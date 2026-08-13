# ConversAI

ConversAI è un'applicazione web per la gestione di conversazioni testuali con un assistente simulato. Il progetto permette di creare spazi di lavoro tematici (Progetti), aprire Conversazioni e scambiare messaggi con un'intelligenza artificiale simulata lato server.

## Autore
* **Aurora Bressan** (Matricola: 164091)

## Tecnologie Utilizzate
* **Front-end:** HTML5, CSS3 (Flexbox), JavaScript (Vanilla, Fetch API)
* **Back-end:** Node.js, Express.js
* **Database:** SQLite3

## Prerequisiti
Per eseguire il progetto in locale è necessario avere installato [Node.js](https://nodejs.org/) (che include il gestore di pacchetti `npm`).

## Installazione e Avvio

1. **Clonare o scaricare la repository**
   Scaricare i file del progetto e aprire il terminale all'interno della cartella principale (dove si trova il file `package.json`).

2. **Installare le dipendenze**
   Installare i moduli necessari (Express e SQLite3) eseguendo il comando:
   ```bash
   npm install

3. **Inizializzare il database e avviare il server**
   Il database SQLite viene inizializzato automaticamente al primo avvio tramite il file database.js (utilizzando le istruzioni CREATE TABLE IF NOT EXISTS).
   Per avviare il server locale, eseguire:
   npm start

4. **Utilizzare l'applicazione**
   Una volta avviato il server, aprire il browser preferito e andare all'indirizzo:
   http://localhost:3000

## Struttura del Progetto
**/public** : Contiene i file statici del front-end (index.html, base.css) e la logica client nella sottocartella /js (api.js, main.js, render.js).

**/src** : Contiene la logica di back-end (server.js, database.js, assistant.js).

**/data** : Cartella di destinazione in cui viene generato automaticamente il file del database conversai.sqlite.