# Bertina

**One tap to make your Dreame robot vacuum switch floors and clean.**

*[Versión en español](README.md)*

Bertina is a small Google Apps Script plus a phone shortcut. With one button on your home screen, your Dreame robot vacuum switches to the map of the floor you pick and starts cleaning. You can also pause, resume, send it back to the dock, or ask it to say where it is.

A [Labsnorma](https://github.com/labsnorma) project.

> **Important.** Bertina uses the Dreamehome cloud in an **unofficial** way. It is not affiliated with or endorsed by Dreame, and it can stop working at any time if Dreame changes something. Use it at your own risk. "Dreame" is a trademark of its owners and is mentioned only to indicate compatibility.

## Why it exists

With two floors mapped, neither Apple Home (Matter) nor Dreamehome scenes can change the robot's active map. Routines only start cleaning if the loaded map is the one for that floor. Bertina covers that step: it switches the map and then starts cleaning, with one tap.

## What you need

- A Dreame robot with several saved maps. **Only tested on a Dreame L10s Ultra Gen 3**, with a Europe-region account. Other models may behave differently.
- A Dreamehome account that signs in with **email and password**. If you sign in with Google or Apple, this approach won't work.
- A Google account (for Apps Script, free).
- An iPhone (Shortcuts app) or an Android phone (HTTP Shortcuts app).
- A computer for the initial setup. The Apps Script editor is hard to use on a phone.

## How it works

```
Phone shortcut  ──►  your Apps Script (web app)  ──►  Dreamehome cloud  ──►  your robot
   (one tap)           signs in, signs the command,
                       switches map and cleans
```

Everyone installs the script in **their own** Google account. Your Dreamehome password lives only in your script's properties. Nobody else is in the loop, and Bertina does not receive or store any of your data.

## Setup

### 1. Create the project

1. Go to [script.google.com](https://script.google.com) and create a **new project**.
2. Delete what's in the editor and paste the contents of [`Codigo.gs`](Codigo.gs).
3. Save.

### 2. Add your details as script properties

Click the gear (**Project Settings**), scroll to **Script Properties** and add:

| Property | Value |
|---|---|
| `DREAME_EMAIL` | your Dreamehome email |
| `DREAME_PASSWORD` | your Dreamehome password |
| `DREAME_TOKEN` | a long key you make up, with no spaces or odd symbols |
| `DREAME_MAPA_1` | map id of floor 1 (you'll find it in step 4) |
| `DREAME_MAPA_2` | map id of floor 2 (step 4) |

Optional: `DREAME_NOMBRE_1`, `DREAME_NOMBRE_2` (names shown in messages), `DREAME_REGION` (default `eu`), `DREAME_COUNTRY` (default `ES`; if login fails, try `GB`) and `DREAME_LANG` (default `en`).

### 3. Test the login

In the function dropdown pick `pruebaLogin` and click **Run**. Accept the permissions Google asks for. The log should show `LOGIN OK`. Then run `pruebaDispositivos`: your robot should be listed.

### 4. Find your map ids

1. In Dreamehome, select **floor 1** and run `leerMapas`. Note the `curr_id` shown in the log (the `mapa:` lines list the saved maps).
2. Select **floor 2** and repeat.
3. Save each number in `DREAME_MAPA_1` and `DREAME_MAPA_2`.

### 5. Test map switching and cleaning

1. With the robot on its dock, run `probarCambioPlanta1` and then `probarCambioPlanta2`. They only switch the map. Check in Dreamehome that the floor changes (it may take a few seconds).
2. Then try `limpiarPlanta1`. **This one does start the robot**, so put it on that floor's dock and leave clear space.

### 6. Publish as a web app

1. **Deploy → New deployment → Web app.**
2. *Execute as:* **Me**. *Who has access:* **Anyone**.
3. Copy the URL ending in `/exec`.
4. Check it is protected: open `…/exec?accion=planta1&token=wrong` in a browser. It must answer **No autorizado** and the robot must not move.

If you change the code later, go to **Deploy → Manage deployments →** pencil **→ New version**. The URL stays the same.

## Available commands

| URL (`…/exec?…&token=YOUR_KEY`) | What it does |
|---|---|
| `accion=planta1` | Switches to floor 1's map and cleans |
| `accion=planta2` | Switches to floor 2's map and cleans |
| `accion=pausar` | Pauses cleaning |
| `accion=seguir` | Resumes a paused cleaning |
| `accion=parar` | Stops cleaning |
| `accion=base` | Sends the robot back to its dock |
| `accion=localizar` | The robot announces where it is (not verified on the L10s Ultra Gen 3) |

Don't use `planta1` or `planta2` to resume a paused cleaning: they switch maps and start a new cleaning from scratch. Use `seguir` for that.

## Phone shortcuts

### iPhone (Shortcuts)

A single shortcut with a menu:

1. **Choose from Menu** with the options *Planta 1, Planta 2, Pausar, Seguir, Base* (and *Localizar* if you like).
2. Inside each option: **Get Contents of URL** with its address (`…/exec?accion=planta1&token=YOUR_KEY`, etc.) and **Show Result** below it, so you can see the response.
3. Add it to your home screen from the share button.

### Android (HTTP Shortcuts)

1. Install **HTTP Shortcuts**.
2. Create a **Select** variable with the same options (values `planta1`, `planta2`, `pausar`, `seguir`, `base`).
3. Create a shortcut with the URL `…/exec?accion={variable}&token=YOUR_KEY` and put it on your home screen.

## Security and privacy

- **Your `DREAME_TOKEN` is the key to your robot.** Anyone with your URL and that key can move it. Don't share screenshots of your shortcuts or the full URL.
- **Never upload your password, token or URL** to GitHub or anywhere else. This repository's code doesn't contain them: they are read from your script's properties.
- Bertina has no server of its own. It doesn't receive, store or send your data to anyone except the Dreame cloud, from your own script.
- The Dreame cloud sometimes answers "no response" (code 80001) even though the robot does run the command. The script treats that as success.

## Limitations

- Unofficial API: it can break without notice.
- Only tested on a Dreame L10s Ultra Gen 3, with two maps, in Europe.
- It only handles two floors and the first robot on the account.
- Cloud map switching was unreliable in other projects that tried it. It works here with the model above, but there are no guarantees for other models.
- If you use Home Assistant, its Dreame integration already covers this and is far more mature.

## Does it work on your model?

If you try it on another Dreame, open an issue with the model, region and which commands worked. That way we can build up a list of tested models.

## Credits

The protocol and commands come from community work. Thanks to:

- [malard/node-dreame](https://github.com/malard/node-dreame), for the sign-in documentation.
- [Tasshack/dreame-vacuum](https://github.com/Tasshack/dreame-vacuum), the Home Assistant integration, the source of the commands, map selection and request signing.

Check those projects' licenses if you reuse parts of this code.

## License

[MIT](LICENSE) © 2026 Labsnorma
