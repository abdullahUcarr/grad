import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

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
    const socket = new SockJS('http://localhost:8081/ws-alerts');

    const stompClient = new Client({
      webSocketFactory: () => socket,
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
            return [normalizedTransaction, ...prev].slice(0, 50);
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