import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

// WebSocket yayını worker-service üzerindedir (varsayılan: 8081).
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'http://localhost:8081';

export function useFraudAlerts() {
  const [liveAlert, setLiveAlert] = useState(null);
  const [latestTransaction, setLatestTransaction] = useState(null);
  const [alertHistory, setAlertHistory] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  const [fraudSignal, setFraudSignal] = useState(0);
  const [feedFilter, setFeedFilter] = useState('all');

  const pausedRef = useRef(isPaused);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const stompClient = new Client({
      // Her (yeniden) bağlantı denemesinde yeni bir SockJS örneği gerekir;
      // aynı socket nesnesi tekrar kullanılırsa reconnect çalışmaz.
      webSocketFactory: () => new SockJS(`${WS_BASE_URL}/ws-alerts`),
      reconnectDelay: 5000,
      onConnect: () => {
        stompClient.subscribe('/topic/all-transactions', (message) => {
          const transactionData = JSON.parse(message.body);

          const normalizedTransaction = {
            ...transactionData,
            violatedRules: transactionData.violatedRules ?? [],
            receivedAt: Date.now(),
            uniqueId: crypto.randomUUID(),
          };

          setLatestTransaction(normalizedTransaction);

          setAlertHistory((prev) => {
            if (pausedRef.current) return prev;
            // Highlight animasyonu sadece en son gelen kayıtta oynasın diye
            // tazelik bilgisini render yerine mesaj geldiği anda işaretliyoruz.
            const previous = prev.map((item) =>
              item.isFresh ? { ...item, isFresh: false } : item
            );
            return [{ ...normalizedTransaction, isFresh: true }, ...previous].slice(0, 50);
          });
        });

        stompClient.subscribe('/topic/frauds', (message) => {
          const fraudData = JSON.parse(message.body);

          const normalizedFraudAlert = {
            ...fraudData,
            status: 'FRAUD',
            violatedRules: fraudData.violatedRules ?? [],
            receivedAt: Date.now(),
            uniqueId: crypto.randomUUID(),
          };

          setLiveAlert(normalizedFraudAlert);
          setFraudSignal((prev) => prev + 1);

          setTimeout(() => {
            setLiveAlert(null);
          }, 5000);
        });
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame);
      },
    });

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, []);

  const clearAlertHistory = () => setAlertHistory([]);

  const filteredAlertHistory = alertHistory.filter((item) => {
    if (feedFilter === 'fraud') return item.status === 'FRAUD';
    if (feedFilter === 'approved') return item.status === 'APPROVED';
    return true;
  });

  return {
    liveAlert,
    latestTransaction,
    alertHistory: filteredAlertHistory,
    isPaused,
    setIsPaused,
    clearAlertHistory,
    fraudSignal,
    feedFilter,
    setFeedFilter,
  };
}