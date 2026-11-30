# Phone shortcuts for Bertina

*[Versión en español](ATAJOS.md)*

This guide starts where the [README](README.en.md) setup ends: your script is published as a web app and you have a URL ending in `/exec`. Now you need the button on your phone.

What you'll end up with: **a single icon on your home screen** that opens a menu with *Planta 1, Planta 2, Pausar, Seguir and Base*. Tap an option and your robot obeys.

> **Before you start.** You need your full `/exec` URL and your `DREAME_TOKEN`. That key is the key to your robot: anyone with the URL and the key can move it. Don't share screenshots of these steps with the URL or token visible.

## 0. Prepare your addresses

Each command is the same URL with a different ending. Replace `YOUR_URL` with your `/exec` address and `YOUR_KEY` with your `DREAME_TOKEN`:

| Menu option | Full address |
|---|---|
| Planta 1 | `YOUR_URL?accion=planta1&token=YOUR_KEY` |
| Planta 2 | `YOUR_URL?accion=planta2&token=YOUR_KEY` |
| Pausar | `YOUR_URL?accion=pausar&token=YOUR_KEY` |
| Seguir | `YOUR_URL?accion=seguir&token=YOUR_KEY` |
| Base | `YOUR_URL?accion=base&token=YOUR_KEY` |
| Localizar (optional) | `YOUR_URL?accion=localizar&token=YOUR_KEY` |

Example with made-up data:
`https://script.google.com/macros/s/AKfy-EXAMPLE/exec?accion=planta1&token=my-long-key-123`

**Safe test first.** Paste the *Planta 1* address into your phone's browser, but with `token=wrong`. It must answer **No autorizado** and the robot must not move. If it answers anything else, go back to step 6 of the README.

**Tip.** Write these addresses in a note on your phone and copy them from there. You'll paste them several times, and typing them by hand invites mistakes.

---

## iPhone (Shortcuts app)

The **Shortcuts** app comes with the iPhone. If you deleted it, it's free on the App Store.

### 1. Create the shortcut

1. Open **Shortcuts** and tap **+** (top right) to create a new shortcut.
2. Tap the name at the top and call it **Bertina**.

### 2. Add the menu

1. Tap **Add Action** and search for **Choose from Menu**. On some language settings it's called **Seleccionar del menú** or **Elegir del menú**.
2. The action comes with two sample options. Change them to **Planta 1** and **Planta 2**, and use **Add New Item** to add **Pausar**, **Seguir** and **Base** (and **Localizar** if you like).
3. Below it, an empty block appears for each option.

### 3. What each option does

Inside **each** menu option, add these two actions, in this order:

1. **Get Contents of URL**. Type the full address of that option from the table in step 0.
2. **Show Result**. It lets you see Bertina's reply, e.g. "Limpiando planta 1…". If you can't find it, search for **Show**.

Repeat for every option, changing only the address.

> Trick: to avoid typing the address five times, finish the first option, long-press the two actions, copy them and paste under the next option. Then change only the `accion=` part.

### 4. Test it

1. Tap the **▶** button at the bottom right.
2. Pick **Base** or **Localizar** for a gentle first test.
3. The first time, iOS may ask whether Shortcuts can connect to `script.google.com`. Tap **Allow**.
4. You should see a message like "Volviendo a la base (code 0)". Sometimes the Dreame cloud answers "no response" even though the robot obeys; the script treats that as success.

### 5. Put it on your home screen

1. In the shortcut editor, open the shortcut's **Details** (settings icon or the shortcut name).
2. Choose **Add to Home Screen**.
3. You can change the name and icon (for example with the Bertina logo) before confirming.
4. Tap **Add**.

You can also launch it by voice: "Hey Siri, Bertina". Siri opens the menu.

### If you share your shortcut

Don't share your shortcut's iCloud link as it is: it contains your URL and your key. Before sharing, replace the addresses with `YOUR_URL` and `YOUR_KEY`.

---

## Android (HTTP Shortcuts app)

Android doesn't ship with a Shortcuts-style app, but there is a free, open-source one called **HTTP Shortcuts**. Do these steps on the phone you'll use. Menu names may differ slightly between versions; the [official documentation](https://http-shortcuts.rmy.ch) has the details.

### 1. Install the app

Search for **HTTP Shortcuts** on Google Play or F-Droid. The author is Waboodoo.

### 2. Create the menu variable

The app calls *variables* the values you can pick when a shortcut runs. You'll use one for the menu:

1. Open **Variables** and create a new one.
2. Choose the type **Selection** (in some versions, **Multiple Choice**).
3. Name it `opcion`.
4. Add the options. Each has a **label** you'll see in the menu and a **value** that gets sent:

| Label (what you see) | Value (what gets sent) |
|---|---|
| Planta 1 | `planta1` |
| Planta 2 | `planta2` |
| Pausar | `pausar` |
| Seguir | `seguir` |
| Base | `base` |
| Localizar (optional) | `localizar` |

5. Save.

### 3. Create the shortcut

1. Create a new shortcut of the regular type (**Regular shortcut**) and call it **Bertina**.
2. In **URL**, type `YOUR_URL?accion=` and, right after it, insert the `opcion` variable with the variables button next to the field (the `{ }` icon). Then add `&token=YOUR_KEY`. It should read:

   `YOUR_URL?accion=` + *(opcion variable)* + `&token=YOUR_KEY`

3. Method: **GET**.
4. In the **response handling** section, choose to show it in a **dialog** or a message, so you can see Bertina's reply.
5. Save.

### 4. Test it

Tap the shortcut. It will ask which option you want; pick **Base** or **Localizar** for a gentle first test. The reply should show "(code 0)".

### 5. Put it on your home screen

Long-press the shortcut in the app's list and choose the option to **place it on the home screen**. Each time you tap it, the menu will appear.

---

## If something doesn't work

| What you see | What's happening |
|---|---|
| **No autorizado** | The URL's token doesn't match `DREAME_TOKEN`. Compare them, with no extra spaces |
| **Ocupado, otra orden en curso** | You sent two commands in a row. Wait a few seconds |
| **Acción desconocida** | The `accion=` part is misspelled. Check the table in step 0 |
| **Falta DREAME_MAPA_1…** | That property is missing in the script. Go back to step 4 of the README |
| **ERROR** followed by long text | Login or the command failed. Run `pruebaLogin` in the Apps Script editor to see why |
| Nothing happens on the robot but it says "code 0" | Check in Dreamehome that the robot is on that floor's dock. If it was off or offline, it ignores the command |
| It switched floors but didn't clean | After switching maps the script waits 6 seconds. Try again with the robot on its dock |

If it still doesn't work, open an issue in the repository with what the Apps Script **Execution log** shows. **Before pasting it, check it doesn't contain your URL or your key.**
