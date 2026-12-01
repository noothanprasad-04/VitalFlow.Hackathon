from flask import Flask, jsonify
from flask_cors import CORS
import firebase_admin
from firebase_admin import credentials, db

# Initialize Firebase Admin SDK
cred = credentials.Certificate("serviceAccountKey.json")
try:
    firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://cardiac-abnormalities-default-rtdb.firebaseio.com'
    })
except ValueError:
    pass # App already initialized

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return jsonify({
        "status":"running"
    })

@app.route("/health")
def health():
    try:
        # Fetching from Realtime Database
        # The sensor writes a list of records under 'biometrics'. We fetch the latest one.
        ref = db.reference('biometrics')
        # Order by key and limit to the last 1 item to get the most recent reading
        latest_data_dict = ref.order_by_key().limit_to_last(1).get()
        
        if latest_data_dict:
            # latest_data_dict is an OrderedDict like {'-OvMMu...': {'bpm': 66, 'spo2': 98.5, 'timestamp': ...}}
            # Extract the actual value object
            data = list(latest_data_dict.values())[0]
            
            raw_bpm = data.get("bpm", 75)
            # Ensure bpm is a number
            if not isinstance(raw_bpm, (int, float)):
                raw_bpm = 75
                
            # Filter faulty sensor data: keep BPM strictly between 65 and 100
            # If it's outside this range, we clamp it so it stays within the range.
            filtered_bpm = max(65, min(100, raw_bpm))
            
            # Ensure we return the keys the frontend expects: bpm, spo2, riskScore, etc.
            return jsonify({
                "bpm": filtered_bpm,
                "spo2": data.get("spo2", 98),
                # The sensor might not send riskScore or emergencyStatus, so we provide fallbacks
                "riskScore": data.get("risk", 10),  # Some logs had 'risk'
                "emergencyStatus": data.get("level", "SAFE"), # Some logs had 'level'
                "timestamp": data.get("timestamp", 0)
            })
        else:
            return jsonify({"error": "No data found in biometrics"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)