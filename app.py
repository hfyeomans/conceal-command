#!/usr/bin/env python3
"""
Missile Command Web Game Server
A simple Flask web server for hosting the Missile Command game
"""
from flask import Flask, render_template
import os

app = Flask(__name__)

@app.route('/')
def index():
    """Serve the main game page"""
    return render_template('index.html')

@app.route('/health')
def health():
    """Health check endpoint for ZTNA testing"""
    return {'status': 'healthy', 'game': 'missile-command'}, 200

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    host = os.environ.get('HOST', '0.0.0.0')
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'

    print(f"Starting Missile Command Game Server on {host}:{port}")
    print(f"Open your browser to http://localhost:{port}")

    app.run(host=host, port=port, debug=debug)
