import json
import os
from http.server import SimpleHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CARDS_FILE = os.path.join(BASE_DIR, 'cards.json')


def load_cards():
    if not os.path.exists(CARDS_FILE):
        return []
    with open(CARDS_FILE, 'r', encoding='utf-8') as f:
        return json.load(f)


def save_cards(cards):
    with open(CARDS_FILE, 'w', encoding='utf-8') as f:
        json.dump(cards, f, ensure_ascii=False, indent=2)


class APIHandler(SimpleHTTPRequestHandler):
    def send_json(self, data, status=200):
        payload = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(payload)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(payload)

    def handle_api_cards(self):
        cards = load_cards()
        parsed = urlparse(self.path)
        path_parts = parsed.path.strip('/').split('/')

        if len(path_parts) == 1:
            return self.send_json(cards)

        if len(path_parts) == 2:
            try:
                card_id = int(path_parts[1])
            except ValueError:
                return self.send_error(400, 'Invalid card id')
            card = next((item for item in cards if item.get('id') == card_id), None)
            if card is None:
                return self.send_error(404, 'Card not found')
            return self.send_json(card)

        return self.send_error(404, 'Not found')

    def do_OPTIONS(self):
        if self.path.startswith('/api/'):
            self.send_response(204)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.end_headers()
        else:
            super().do_OPTIONS()

    def do_GET(self):
        if self.path.startswith('/api/cards'):
            return self.handle_api_cards()
        return super().do_GET()

    def do_POST(self):
        if self.path == '/api/cards':
            length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(length)
            card_data = json.loads(body.decode('utf-8'))
            cards = load_cards()
            next_id = max((item.get('id', 0) for item in cards), default=0) + 1
            card_data['id'] = next_id
            cards.append(card_data)
            save_cards(cards)
            return self.send_json(card_data, 201)
        return self.send_error(404, 'Not found')

    def do_PUT(self):
        if self.path.startswith('/api/cards/'):
            length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(length)
            card_data = json.loads(body.decode('utf-8'))
            parsed = urlparse(self.path)
            card_id = int(parsed.path.rsplit('/', 1)[-1])
            cards = load_cards()
            for index, item in enumerate(cards):
                if item.get('id') == card_id:
                    card_data['id'] = card_id
                    cards[index] = card_data
                    save_cards(cards)
                    return self.send_json(card_data)
            return self.send_error(404, 'Card not found')
        return self.send_error(404, 'Not found')

    def do_DELETE(self):
        if self.path.startswith('/api/cards/'):
            parsed = urlparse(self.path)
            card_id = int(parsed.path.rsplit('/', 1)[-1])
            cards = load_cards()
            remaining = [item for item in cards if item.get('id') != card_id]
            if len(remaining) == len(cards):
                return self.send_error(404, 'Card not found')
            save_cards(remaining)
            self.send_json({'deleted': card_id})
            return
        return self.send_error(404, 'Not found')


if __name__ == '__main__':
    port = 8000
    server_address = ('', port)
    handler_class = APIHandler
    os.chdir(BASE_DIR)
    httpd = HTTPServer(server_address, handler_class)
    print(f'Serving on http://127.0.0.1:{port}')
    httpd.serve_forever()
