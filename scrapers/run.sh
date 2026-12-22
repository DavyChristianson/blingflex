#!/bin/bash
# Wrapper script to run scrapers from Node.js scheduler
# Activates venv and runs main.py

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Activate virtual environment and run scraper
source venv/bin/activate
python3 main.py

exit 0
