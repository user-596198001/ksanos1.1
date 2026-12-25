#include <ESP32Servo.h>

Servo myServo;

int trigPin = 27;
int echoPin = 26;
int buzzerPin = 25;
int servoPin = 13;
int pitch = 2500;

void setup() {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(buzzerPin, OUTPUT);
  myServo.attach(servoPin);
  Serial.begin(115200);
}

void loop() {
  for (int angle = 15; angle <= 165; angle++) {
    myServo.write(angle);
    checkDistance();
  }
  for (int angle = 165; angle >= 15; angle--) {
    myServo.write(angle);
    checkDistance();
  }
}

void beep(int ms) {
  int halfWave = 1000000 / pitch / 2;
  long cycles = (long)ms * pitch / 1000;
  for (long i = 0; i < cycles; i++) {
    digitalWrite(buzzerPin, HIGH);
    delayMicroseconds(halfWave);
    digitalWrite(buzzerPin, LOW);
    delayMicroseconds(halfWave);
  }
}

void checkDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH, 30000);
  int distance = duration * 0.034 / 2;
  Serial.println(distance);

  if (distance > 0 && distance <= 10) {
    beep(30);
  } else if (distance > 10 && distance <= 20) {
    beep(30);
    delay(30);
  } else if (distance > 20 && distance <= 40) {
    beep(30);
    delay(150);
  } else {
    delay(30);
  }
}
