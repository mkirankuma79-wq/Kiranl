MEGA PLAYERS AUCTION - WEBSOCKET SETUP

ఫైల్స్:
1. index.html - GitHub Pages లో పెట్టాలి.
2. server.js + package.json - Node.js WebSocket server లో deploy చేయాలి.

SERVER START:
- Node.js 18 లేదా కొత్త version అవసరం.
- ఈ రెండు server ఫైల్స్ ఒకే folder లో పెట్టండి.
- Terminal లో: npm install
- తరువాత: npm start
- Server health URL ను browser లో తెరిస్తే JSON status: ok రావాలి.
- Hosting platform ఇచ్చే HTTPS URL ను WebSocket URL గా మార్చాలి:
  https://example-host.com -> wss://example-host.com
  (స్థానిక పరీక్షకు ws://localhost:8080)

APP CONNECT:
- GitHub Pages లో index.html తెరవండి.
- Room button నొక్కండి.
- WebSocket Server URL పెట్టండి.
- Connect Live Server నొక్కండి.
- అన్ని మొబైళ్లలో ఒకే URL మరియు Room Code DEC20-AUCTION ఉపయోగించండి.

OFFLINE:
- Server URL ఖాళీగా ఉంచినా Offline Auction పనిచేస్తుంది.
- డేటా ఆ మొబైల్ browser localStorage లోనే సేవ్ అవుతుంది.
- Offline డేటా వేరే మొబైల్‌కు ఆటోమేటిక్‌గా వెళ్లదు.

గమనికలు:
- GitHub Pages HTML ను host చేస్తుంది; WebSocket server ను వేరుగా deploy చేయాలి.
- Server process restart అయినా room state JSON file లో రాయడానికి ప్రయత్నిస్తుంది. Hosting platform persistent disk આપેనా என்பதை తనిఖీ చేయండి.
- ఇది ప్రాథమిక demo server. Public production use కు room authentication, HTTPS/WSS, rate limits, server-side role/auction validation అవసరం.
- Admin/Captain PIN లు ప్రస్తుతం HTML లో client-side గా ఉంటాయి; వాటిని secure authentication గా భావించవద్దు.
- Server URL ను యాప్‌లో ఒక్కో మొబైల్‌లో ఒకసారి నమోదు చేయాలి.
