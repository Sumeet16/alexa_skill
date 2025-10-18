const express = require("express");
const bodyParser = require("body-parser");
const app = express();

app.use(bodyParser.json());

app.post("/", (req, res) => {
  const directive = req.body.directive;

  // Discovery
  if (directive.header.namespace === "Alexa.Discovery" && directive.header.name === "Discover") {
    const payload = {
      endpoints: [
        {
          endpointId: "light_bulb_01",
          manufacturerName: "MyESP",
          friendlyName: "Light Bulb",
          description: "ESP32 Relay Light",
          displayCategories: ["LIGHT"],
          cookie: {},
          capabilities: [
            {
              type: "AlexaInterface",
              interface: "Alexa.PowerController",
              version: "3",
              properties: { supported: [{ name: "powerState" }], retrievable: true }
            },
            { type: "AlexaInterface", interface: "Alexa", version: "3" }
          ]
        }
      ]
    };

    res.json({
      event: {
        header: {
          namespace: "Alexa.Discovery",
          name: "Discover.Response",
          messageId: "abc-123",
          payloadVersion: "3"
        },
        payload
      }
    });
  }

  // Power control (turn on/off)
  else if (directive.header.namespace === "Alexa.PowerController") {
    const powerState = directive.header.name === "TurnOn" ? "ON" : "OFF";
    console.log("Set light:", powerState);

    // Send request to ESP32 via ngrok or direct IP
    const fetch = require("node-fetch");
    fetch(`https://cb705f64fb32.ngrok-free.app/${powerState.toLowerCase()}`);

    res.json({
      context: { properties: [{ namespace: "Alexa.PowerController", name: "powerState", value: powerState, timeOfSample: new Date().toISOString(), uncertaintyInMilliseconds: 500 }] },
      event: {
        header: {
          namespace: "Alexa",
          name: "Response",
          messageId: "abc-456",
          correlationToken: directive.header.correlationToken,
          payloadVersion: "3"
        },
        endpoint: { endpointId: "light_bulb_01" },
        payload: {}
      }
    });
  }
});

// Start server
app.listen(3000, () => console.log("Alexa Smart Home endpoint running"));
