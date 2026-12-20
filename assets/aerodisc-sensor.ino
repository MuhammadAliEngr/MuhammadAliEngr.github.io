#include <Arduino.h>
#include <SensirionI2CSdp.h>
#include <Wire.h>

SensirionI2CSdp sdp;

void setup() {
    Serial.begin(115200);
    while (!Serial) {
        delay(100);
    }

    Wire.begin();

    uint16_t error;
    char errorMessage[256];

    sdp.begin(Wire, SDP8XX_I2C_ADDRESS_0);

    uint32_t productNumber;
    uint8_t serialNumber[8];
    uint8_t serialNumberSize = 8;

    // Stop any existing continuous measurement
    sdp.stopContinuousMeasurement();

    // Read sensor info
    error = sdp.readProductIdentifier(productNumber, serialNumber, serialNumberSize);
    if (error) {
        Serial.print("Error trying to execute readProductIdentifier(): ");
        errorToString(error, errorMessage, 256);
        Serial.println(errorMessage);
    } else {
        Serial.print("ProductNumber: ");
        Serial.print(productNumber);
        Serial.print("\tSerialNumber: 0x");
        for (size_t i = 0; i < serialNumberSize; i++) {
            Serial.print(serialNumber[i], HEX);
        }
        Serial.println();
    }

    // Start continuous measurement
    error = sdp.startContinuousMeasurementWithDiffPressureTCompAndAveraging();
    if (error) {
        Serial.print("Error trying to execute startContinuousMeasurementWithDiffPressureTCompAndAveraging(): ");
        errorToString(error, errorMessage, 256);
        Serial.println(errorMessage);
    }
}

void loop() {
    uint16_t error;
    char errorMessage[256];

    float differentialPressure;
    float temperature;

    // Wait before reading
    delay(1000);

    // Read measurement
    error = sdp.readMeasurement(differentialPressure, temperature);

    if (error) {
        Serial.print("Error trying to execute readMeasurement(): ");
        errorToString(error, errorMessage, 256);
        Serial.println(errorMessage);
    } else {
        Serial.print("DifferentialPressure [Pa]: ");
        Serial.print(differentialPressure);
        Serial.print("\tTemperature [°C]: ");
        Serial.println(temperature);
    }
}
