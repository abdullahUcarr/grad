#!/bin/bash

# Manuel Veri Girişi Script'i
# Kullanım:
# ./manual-input.sh user_1 500 Istanbul
# ./manual-input.sh user_1 500 "New York"

USER_ID="$1"
AMOUNT="$2"
shift 2
LOCATION="$*"

if [ -z "$USER_ID" ] || [ -z "$AMOUNT" ] || [ -z "$LOCATION" ]; then
    echo "❌ Hata: Parametreler eksik!"
    echo "Doğru kullanım: ./manual-input.sh user_1 500 Istanbul"
    echo 'Çok kelimeli konum için: ./manual-input.sh user_1 500 "New York"'
    exit 1
fi

if ! [[ "$AMOUNT" =~ ^[0-9]+([.][0-9]+)?$ ]]; then
    echo "❌ Hata: amount sayısal olmalı."
    exit 1
fi

TIMESTAMP=$(date +%s%3N)

echo "🚀 İşlem gönderiliyor: Kullanıcı: $USER_ID, Tutar: $AMOUNT, Konum: $LOCATION"

BODY="{\"userId\": \"$USER_ID\", \"amount\": $AMOUNT, \"location\": \"$LOCATION\", \"timestamp\": $TIMESTAMP}"

# Gövde stdin üzerinden gönderilir (--data-binary @-). Windows/Git Bash'te curl'e
# argüman olarak verilen metin sistem kod sayfasına çevrildiği için "İzmir" gibi
# Türkçe karakterler geçersiz UTF-8'e dönüşüyordu.
HTTP_CODE=$(printf '%s' "$BODY" | curl -s -o /tmp/manual_input_response.txt -w "%{http_code}" -X POST http://localhost:8080/api/transactions \
     -H "Content-Type: application/json; charset=UTF-8" \
     --data-binary @-)

echo "📡 HTTP Durum Kodu: $HTTP_CODE"
cat /tmp/manual_input_response.txt
echo

if [ "$HTTP_CODE" -ge 200 ] && [ "$HTTP_CODE" -lt 300 ]; then
    echo "✅ İşlem başarıyla tamamlandı."
else
    echo "❌ İşlem başarısız oldu."
    exit 1
fi