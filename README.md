# Missile Command - ZTNA Test Game

A Python-based web game application for testing Zero Trust Network Access (ZTNA) products. This classic Missile Command game is served via Flask and can be easily hosted for network security testing.

## Features

- **Web-based gameplay**: Runs in any modern browser
- **Python Flask server**: Lightweight and easy to deploy
- **Health check endpoint**: `/health` for monitoring and ZTNA testing
- **Retro arcade gameplay**: Classic missile command mechanics
- **Progressive difficulty**: Levels get harder as you advance
- **Score tracking**: Compete for high scores

## Quick Start

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)

### Installation

1. **Clone or navigate to the repository:**
   ```bash
   cd conceal-command
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

   Or install manually:
   ```bash
   pip install Flask==3.0.0 Werkzeug==3.0.1
   ```

### Running the Game

1. **Start the server:**
   ```bash
   python app.py
   ```

   Or make it executable and run:
   ```bash
   chmod +x app.py
   ./app.py
   ```

2. **Open your browser** and navigate to:
   ```
   http://localhost:5000
   ```

3. **Start playing!** Click the "START GAME" button and defend your cities.

## How to Play

### Objective
Defend your 6 cities from incoming enemy missiles by destroying them with your anti-missiles.

### Controls
- **Click anywhere on the screen** to launch an anti-missile to that location
- Anti-missiles will explode when they reach the clicked location
- Destroy enemy missiles before they hit your cities or ground

### Scoring
- **+10 points** for each enemy missile destroyed
- **-100 points** for each city lost
- Survive waves to advance to higher levels

### Game Mechanics
- You start with **30 rounds of ammunition**
- Each level spawns more enemy missiles
- Enemy missiles move faster at higher levels
- You get **+20 ammo** bonus each level
- Game ends when all cities are destroyed or you run out of ammo with missiles still incoming

## Configuration Options

You can customize the server using environment variables:

```bash
# Change port (default: 5000)
PORT=8080 python app.py

# Change host (default: 0.0.0.0)
HOST=127.0.0.1 python app.py

# Enable debug mode (default: False)
DEBUG=true python app.py

# Combine multiple options
PORT=8080 DEBUG=true python app.py
```

## ZTNA Testing Endpoints

### Main Game
- **URL**: `http://localhost:5000/`
- **Method**: GET
- **Response**: HTML game interface

### Health Check
- **URL**: `http://localhost:5000/health`
- **Method**: GET
- **Response**: JSON status
  ```json
  {
    "status": "healthy",
    "game": "missile-command"
  }
  ```

## Network Security Testing

This application is ideal for testing ZTNA solutions:

1. **Access Control Testing**: Configure your ZTNA to allow/deny access to the game server
2. **Health Monitoring**: Use the `/health` endpoint for uptime checks
3. **Session Management**: Test how ZTNA handles websocket-like interactive applications
4. **Multi-user Testing**: Run multiple instances on different ports for load testing

### Example: Running Multiple Instances

```bash
# Terminal 1
PORT=5000 python app.py

# Terminal 2
PORT=5001 python app.py

# Terminal 3
PORT=5002 python app.py
```

## Deployment Options

### Local Development
```bash
python app.py
```

### Production with Gunicorn
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Docker (Optional)
Create a `Dockerfile`:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
```

Build and run:
```bash
docker build -t missile-command .
docker run -p 5000:5000 missile-command
```

## File Structure

```
conceal-command/
├── app.py                      # Flask server
├── requirements.txt            # Python dependencies
├── README.md                   # This file
├── templates/
│   └── index.html             # Game HTML template
└── static/
    ├── css/
    │   └── style.css          # Game styling
    └── js/
        └── game.js            # Game logic
```

## Troubleshooting

### Port Already in Use
```bash
# Use a different port
PORT=8080 python app.py
```

### Module Not Found Error
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

### Can't Connect from Another Machine
```bash
# Make sure you're binding to 0.0.0.0
HOST=0.0.0.0 python app.py

# Check firewall settings
# Allow port 5000 through your firewall
```

### Browser Compatibility
- Requires a modern browser with HTML5 Canvas support
- Tested on Chrome, Firefox, Safari, Edge
- Works on mobile devices (touch to fire)

## Game Tips

1. **Anticipate**: Click ahead of where missiles are going
2. **Strategic explosions**: Place explosions to catch multiple missiles
3. **Protect evenly**: Don't let one side get overwhelmed
4. **Ammo management**: Don't waste shots early on
5. **Chain reactions**: Use explosion radius to destroy multiple missiles

## License

This is a test application for ZTNA product evaluation. Use freely for testing purposes.

## Support

For issues or questions:
- Check the troubleshooting section above
- Review Flask documentation: https://flask.palletsprojects.com/
- Ensure Python and pip are properly installed

---

**Ready to defend your cities? Start the server and open your browser!**
