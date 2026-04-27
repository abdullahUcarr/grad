#!/bin/bash

# Kullanım:
# ./auto-test.sh --duration=20 --rate=2 --anomaly-chance=15 --users=20 --sticky-location=true

DURATION=10
RATE=1
ANOMALY_CHANCE=10
USER_COUNT=20
STICKY_LOCATION=true

CITIES=("Istanbul" "Ankara" "Izmir" "Antalya" "Bursa" "Adana" "Trabzon")

for i in "$@"; do
  case $i in
    --duration=*) DURATION="${i#*=}" ;;
    --rate=*) RATE="${i#*=}" ;;
    --anomaly-chance=*) ANOMALY_CHANCE="${i#*=}" ;;
    --users=*) USER_COUNT="${i#*=}" ;;
    --sticky-location=*) STICKY_LOCATION="${i#*=}" ;;
  esac
done

if ! [[ "$DURATION" =~ ^[0-9]+$ ]] || ! [[ "$RATE" =~ ^[0-9]+$ ]] || ! [[ "$ANOMALY_CHANCE" =~ ^[0-9]+$ ]] || ! [[ "$USER_COUNT" =~ ^[0-9]+$ ]]; then
  echo "❌ duration, rate, anomaly-chance ve users sayısal olmalı."
  exit 1
fi

if [ "$ANOMALY_CHANCE" -lt 0 ] || [ "$ANOMALY_CHANCE" -gt 100 ]; then
  echo "❌ anomaly-chance 0 ile 100 arasında olmalı."
  exit 1
fi

if [[ "$STICKY_LOCATION" != "true" && "$STICKY_LOCATION" != "false" ]]; then
  echo "❌ sticky-location sadece true veya false olabilir."
  exit 1
fi

echo "🚀 OTOMATİK TEST BAŞLADI"
echo "⏱️ Süre: $DURATION saniye"
echo "📊 Hız: Saniyede $RATE istek"
echo "🚨 Anomali İhtimali: %$ANOMALY_CHANCE"
echo "👥 Kullanıcı Sayısı: $USER_COUNT"
echo "📍 Sabit Konum Modu: $STICKY_LOCATION"
echo "--------------------------------------"

USERS=()
declare -A USER_HOME_CITY

for ((u=1; u<=USER_COUNT; u++)); do
  USERS+=("user_$u")
  USER_HOME_CITY["user_$u"]="${CITIES[$RANDOM % ${#CITIES[@]}]}"
done

echo "🏠 Kullanıcı ev şehirleri:"
for user in "${USERS[@]}"; do
  echo " - $user -> ${USER_HOME_CITY[$user]}"
done
echo "--------------------------------------"

END_TIME=$((SECONDS + DURATION))

while [ $SECONDS -lt $END_TIME ]; do
  for ((i=1; i<=RATE; i++)); do
    USER=${USERS[$RANDOM % ${#USERS[@]}]}
    TIMESTAMP=$(date +%s%3N)

    RAND_VAL=$((RANDOM % 100))
    if [ $RAND_VAL -lt $ANOMALY_CHANCE ]; then
      # Anomali üret
      AMOUNT=$((8000 + RANDOM % 15000))

      if [ "$STICKY_LOCATION" = "true" ]; then
        CITY="${CITIES[$RANDOM % ${#CITIES[@]}]}"
        while [ "$CITY" = "${USER_HOME_CITY[$USER]}" ]; do
          CITY="${CITIES[$RANDOM % ${#CITIES[@]}]}"
        done
      else
        CITY="${CITIES[$RANDOM % ${#CITIES[@]}]}"
      fi
    else
      # Normal üret
      AMOUNT=$((50 + RANDOM % 1500))

      if [ "$STICKY_LOCATION" = "true" ]; then
        CITY="${USER_HOME_CITY[$USER]}"
      else
        CITY="${CITIES[$RANDOM % ${#CITIES[@]}]}"
      fi
    fi

    curl -s -X POST http://localhost:8080/api/transactions \
      -H "Content-Type: application/json" \
      -d "{\"userId\":\"$USER\",\"amount\":$AMOUNT,\"location\":\"$CITY\",\"timestamp\":$TIMESTAMP}" > /dev/null &
  done

  sleep 1
done

wait
echo
echo "🏁 Test başarıyla tamamlandı."