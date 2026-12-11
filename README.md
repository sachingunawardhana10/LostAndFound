# CampusLostAndFound

## Description

CampusLostAndFound is a React Native mobile application developed
using Expo and Firebase Cloud Firestore.

This application allows users to publish and manage lost and found
notices on campus.

## Technologies Used

- React Native
- Expo
- TypeScript
- Firebase
- Cloud Firestore
- Expo Router

## Features

- Add Lost and Found notices.
- View notices in real time.
- Filter notices by All, Lost, and Found.
- Edit existing notices.
- Change item status between Lost and Found.
- Delete notices with confirmation.
- Display total Lost and Found item counts.

## Database

Firebase Cloud Firestore is used to store the notices.

Collection name: lost_items

## Project Structure

- app/ - Application screens and navigation.
- config/ - Firebase configuration.
- services/ - Firestore CRUD operations.
- Output_Screens/ - Application output screenshots.

## Installation

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npx expo start
```
