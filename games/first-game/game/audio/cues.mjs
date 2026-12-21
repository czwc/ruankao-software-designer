export default {
  "pack": "ink-and-paper",
  "roles": {
    "ack": {
      "id": "ack",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.043699999999999996,
          "gain": 0.16,
          "from": 588,
          "to": 548.8
        }
      ]
    },
    "contact": {
      "id": "contact",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.092,
          "gain": 0.28,
          "from": 245,
          "to": 133.28
        },
        {
          "type": "noise",
          "at": 0,
          "length": 0.046,
          "gain": 0.24,
          "from": 1430.0000000000002,
          "to": 682
        }
      ],
      "clip": "../assets/pack-audio/ink-and-paper/contact.ogg"
    },
    "mistake": {
      "id": "mistake",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.11499999999999999,
          "gain": 0.3,
          "from": 250.88,
          "to": 135.23999999999998
        },
        {
          "type": "noise",
          "at": 0,
          "length": 0.06899999999999999,
          "gain": 0.16,
          "from": 1045,
          "to": 528
        }
      ]
    },
    "pressure": {
      "id": "pressure",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.13799999999999998,
          "gain": 0.33,
          "from": 372.4,
          "to": 337.12
        },
        {
          "type": "sine",
          "at": 0.1725,
          "length": 0.1495,
          "gain": 0.39,
          "from": 407.68,
          "to": 366.52000000000004
        }
      ]
    },
    "success": {
      "id": "success",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.1955,
          "gain": 0.37,
          "from": 392,
          "to": 392
        },
        {
          "type": "sine",
          "at": 0.08625,
          "length": 0.1955,
          "gain": 0.37,
          "from": 588,
          "to": 588
        }
      ]
    },
    "loss": {
      "id": "loss",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.33349999999999996,
          "gain": 0.42,
          "from": 392,
          "to": 392
        },
        {
          "type": "sine",
          "at": 0.16674999999999998,
          "length": 0.33349999999999996,
          "gain": 0.42,
          "from": 329.28,
          "to": 329.28
        },
        {
          "type": "sine",
          "at": 0.33349999999999996,
          "length": 0.33349999999999996,
          "gain": 0.42,
          "from": 233.23999999999998,
          "to": 233.23999999999998
        }
      ]
    },
    "win": {
      "id": "win",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.3105,
          "gain": 0.43,
          "from": 294,
          "to": 294
        },
        {
          "type": "sine",
          "at": 0.12074999999999998,
          "length": 0.3105,
          "gain": 0.43,
          "from": 392,
          "to": 392
        },
        {
          "type": "sine",
          "at": 0.24149999999999996,
          "length": 0.3105,
          "gain": 0.43,
          "from": 490,
          "to": 490
        },
        {
          "type": "sine",
          "at": 0.36224999999999996,
          "length": 0.3105,
          "gain": 0.43,
          "from": 784,
          "to": 784
        }
      ]
    },
    "draw": {
      "id": "draw",
      "layers": [
        {
          "type": "sine",
          "at": 0,
          "length": 0.21849999999999997,
          "gain": 0.26,
          "from": 294,
          "to": 294
        },
        {
          "type": "sine",
          "at": 0.161,
          "length": 0.21849999999999997,
          "gain": 0.26,
          "from": 294,
          "to": 294
        }
      ]
    },
    "bed": {
      "id": "bed",
      "layers": [
        {
          "type": "sine",
          "from": 98,
          "gain": 0.14
        },
        {
          "type": "sine",
          "from": 147,
          "gain": 0.07
        },
        {
          "type": "sine",
          "from": 220.5,
          "gain": 0.04666666666666667
        }
      ]
    }
  },
  "materials": {}
};
