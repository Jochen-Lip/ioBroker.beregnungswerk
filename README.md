# So gießt der Garten

Lies zuerst die Liste. Danach richtest du die Ventile, die Uhrzeit, die Pumpe und den Tank ein. Jeder Schritt hat ein Bild der aktuellen Seite.

Die Visualisierung ist ein brauchbares Muster. Du kannst und sollst sie an den eigenen Garten anpassen. Im Vis-Editor verschiebst du Karten, lässt weg, was du nicht brauchst, und setzt eigene Bilder. Die Datenpunkte bleiben dieselben.

## So kommt das Bewässerungswerk drauf

1. Links auf **Adapter** tippen.
2. Den Expertenmodus einschalten.
3. **Aus eigener URL installieren** öffnen.
4. Diese Adresse eintragen: `https://github.com/Jochen-Lip/beregnungswerk/tarball/main`
5. Die Instanz anlegen und starten. Der Punkt neben dem Namen muss grün sein.

Auf der Kommandozeile ist es derselbe Weg:

`iobroker url https://github.com/Jochen-Lip/beregnungswerk/tarball/main`

## Zuerst diese Zusatzprogramme

Das Bewässerungswerk selbst steht danach. Die Programme hier kommen extra dazu. Ohne Vis-2 bleibt das Gartenbild leer. Die Karten der Regner bringt das Bewässerungswerk mit, ein extra Programm dafür ist nicht nötig. Für das Muster zeichnet `vis-timeandweather` Uhr und Datum, den Restzeit-Kreis zeichnet `vis-2-widgets-gauges`. Nimmst du Uhr oder Kreis aus der Ansicht, brauchst du das jeweilige Programm nicht. Danach Vis-2 einmal neu starten, damit die Fenster ankommen.

### So setzt du ein Programm dazu

1. Links auf **Adapter** tippen.
2. Den Namen aus der Liste ins Suchfeld schreiben.
3. Auf das Plus tippen und die Instanz starten.
4. Der Punkt neben dem Namen muss grün sein.

### Diese müssen drauf sein

| | Programm | |
| --- | --- | --- |
| ![Web-Server](admin/hilfe-bilder/web.png) | **Web-Server** | Zeigt die Seiten im Browser. Oft ist er schon da. Suchname `web`. |
| ![Vis 2](admin/hilfe-bilder/vis-2.png) | **Vis 2** | Das große Bild vom Garten. Suchname `vis-2`. |
| ![Karten der Regner](admin/hilfe-bilder/inventwo.png) | **Karten der Regner** | Kommen mit dem Bewässerungswerk. Ein extra Programm ist dafür nicht nötig. Die Wetterzeichen liegen im Bildordner des Adapters. |
| ![Skriptausführung](admin/hilfe-bilder/javascript.png) | **Skriptausführung** | Macht die Ventile zur richtigen Zeit auf. Kommt mit dem Bewässerungswerk mit. Der Punkt muss grün sein. Suchname `javascript`. |
| ![Feiertage](admin/hilfe-bilder/feiertage.png) | **Feiertage** | Damit an Feiertagen nicht gegossen wird. Gilt für Deutschland, Österreich, die Schweiz und Italien. Suchname `feiertage`. |

### Für das mitgelieferte Muster

| | Programm | |
| --- | --- | --- |
| ![Zeit und Datum](admin/hilfe-bilder/zeit-wetter.png) | **Zeit und Datum** | Uhr und Datum im Muster. Suchname `vis-timeandweather`. Ohne die Uhr in der Ansicht kannst du es weglassen. |
| ![Restzeit-Kreis](admin/hilfe-bilder/messanzeigen.svg) | **Restzeit-Kreis** | Der Kreis auf der laufenden Kachel. Suchname `vis-2-widgets-gauges`. Ohne den Kreis kannst du es weglassen. |

## Damit Temperatur und Regen eine Zahl zeigen

Ein Wetterdienst reicht. Die einfache Wahl ist `open-meteo-weather`. Dafür brauchst du kein Konto. Hast du schon `daswetter` oder `weatherunderground`, nimmst du den.

**Open-Meteo Wetter.** Temperatur, Feuchte und Regen. Suchname `open-meteo-weather`.

## Nur wenn du eine Nachricht aufs Handy willst

Sonst lässt du den Reiter Nachrichten aus. Einen Dienst genügt.

- **WhatsApp.** Suchname `whatsapp-cmb`. Der ältere Name ist `whatsapp`.
- **Telegram.** Suchname `telegram`.
- **E-Mail.** Suchname `email`.
- **Pushover.** Suchname `pushover`.

## Wenn dein Land bei Feiertage nicht dabei ist

**Feiertage international.** Nimmst du statt Feiertage. Suchname `public-holidays`.

Wenn die Punkte grün sind, startest du das Bewässerungswerk einmal neu. Das Gartenbild legt sich dann von selbst an.

## So läuft die Bewässerung

Zur eingestellten Uhrzeit geht es los. Die Ventile kommen der Reihe nach, zuerst die kleine Nummer. Ohne Parallelbetrieb läuft dabei ein Ventil, die anderen warten. Mit Parallelbetrieb laufen die angehakten Ventile zur gleichen Zeit. Der Rest der Reihe wartet, bis diese Gruppe fertig ist.

Jedes Ventil bleibt so viele Minuten auf, wie bei Dauer steht. In einer Runde bekommt jedes Ventil diese eine Dauer. Steht bei Wiederholungen mehr als 1, kommt dasselbe Ventil in der nächsten Runde noch einmal dran. Zwischen zwei Ventilen liegt eine kurze Pause. Am Ende sind alle Runden durch, dann ist Ruhe.

Die Gesamtzeit eines Ventils ist Dauer mal Wiederholungen. Läuft das Ventil, zeigt der Kreis auf der Kachel, was davon noch übrig ist.

### Pause durch eine Schwelle

![Schwellen](admin/vis-bilder/seite-schwellen.png)

Feuchte, Temperatur oder der Wasserstand können mitten im Lauf Pause sagen. Dann geht das Ventil zu. Die Restzeit bleibt stehen. Sie läuft erst weiter, wenn die Schwelle wieder frei ist.

Fällt der Pegel unter den unteren Wert, schaltet der Tank die gewählte Pumpe ein, bis der obere Wert erreicht ist. Danach macht dasselbe Ventil an derselben Stelle weiter. Die übrigen Ventile warten.

Liegt die Schwelle schon vor dem Start darüber, zum Beispiel zu viel Regen, bleibt die ganze Runde aus. Ein einzelnes Ventil mit gesperrter Schwelle wird übersprungen. Die anderen laufen weiter.

### Was ein Ventil auslässt

![Gesperrte Ventile](admin/vis-bilder/seite-sperren.png)

Reparatur: dieses Ventil bleibt zu und kommt nicht dran. Die Liste Gesperrte Ventile nennt es. Wartung: das Ventil geht auf Dauer auf, damit du den Wasserstrahl und den Winkel einstellen kannst. Das Zeitprogramm lässt es dabei aus. Nachtruhe an der Pumpe und die Winterpause halten den Start an.

Der Schalter Aktiv an der Pumpe lässt den Ausgang der Steuerung folgen. Ohne Bewässerung bleibt der Ausgang aus. Ein/Aus invertieren dreht dieses Signal. Die Einschalt- und Ausschaltverzögerung hängt am Pumpenausgang und gilt für die Ventile dieser Pumpe.

## So stellst du es ein

Unten links immer auf **Speichern** tippen. Sonst ist beim nächsten Öffnen alles wieder wie vorher. Im Stift-Fenster gilt dasselbe für **Übernehmen**.

### 1 Die Regner

![Ventilauswahl](admin/vis-bilder/seite-einstellung-ventile.png)

Reiter **Ventilauswahl**. Für jeden Regner eine Zeile mit Name und Objekt-ID. Der Name steht auf der Kachel. Der Stift öffnet Dauer, Wiederholungen und die Schwellen. Grün wird bewässert, Rot nicht, Weiß ohne Schwelle. Orange ist Reparatur, Hellorange ist Wartung.

### 2 Die Uhrzeit

![Zeiteinstellung](admin/vis-bilder/seite-einstellung-zeiten.png)

Reiter **Zeiteinstellung**. Den Schalter Zeitsteuerung anlassen, sonst gießt nichts von allein. Die Kästen sind die Wochentage. FT ist der Feiertag. Astro hängt die Zeit an Sonnenaufgang oder Sonnenuntergang. Die Winterpause hält die Automatik in dem genannten Zeitraum an.

### 3 Die Pumpe

![Pumpensteuerung](admin/vis-bilder/seite-einstellung-pumpen.png)

Reiter **Pumpensteuerung**. Aktiv schaltet den Automatikbetrieb ein, der Ausgang folgt dann der Steuerung. Der Stift öffnet die Bedingungen. Ventilgesteuert wählt die Ventile dieser Pumpe. Ohne den Haken folgt die erste Pumpe allen Ventilen. Zusätzliche Steuerung blendet Schwellen, analogen Schalter, Durchfluss und die Timer ein. Aktuell zeigt den Ausgang. Zeilen ohne Wert bleiben zu, der Ausgangsstatus bleibt sichtbar.

### 4 Die Nachricht

![Nachrichten](admin/vis-bilder/seite-einstellung-nachrichten.png)

Reiter **Nachrichten**. Alles aus lassen, wenn du keine Nachricht willst. Sonst einen Schalter anmachen und auf **Test** tippen. Kommt die Nachricht an, ist es richtig. Sie nennt den nächsten Start, das Ventil und eine Störung. Der E-Mail-Betreff ist Bewässerung.

### 5 Der Tank

![Wassertank](admin/vis-bilder/seite-einstellung-wassertank.png)

Reiter **Wassertank**. Mehrere Tanks. Die Objekt-ID ist der Füllstand. Der Stift öffnet drei Karten. Pumpe steuern wählt Pumpen aus der Pumpensteuerung, Ausgang und Invertieren bleiben dort. Unterer Wert schaltet die Pumpe ein, oberer Wert schaltet sie aus. Darstellung aktiv legt genau ein Element in den Vis-Editor: Standard, Eigenes Bild, Wasserstand oder Pegelanzeige. Danach geht der Haken aus.

## So liest du das Gartenbild

Das Bild ist das Muster. Was du nicht brauchst, nimmst du im Vis-Editor heraus. Eigene Bilder setzt du an die Stelle der mitgelieferten.

### 6 Die Übersicht

![Übersicht](admin/vis-bilder/seite-uebersicht.png)

Das Bild für jeden Tag. Oben die Ventile mit Namen, Feuchte und Schalter. Der Schalter Ein/Aus oben links hält die Bewässerung an. Rechts Wetter und Sonne. Unten links der Kurzstatus, unten rechts Tank, Leitung und Pumpen. Die zwei Knöpfe unten rechts öffnen Schnell ändern und die Historie.

### 7 Schnell ändern

![Schnell ändern](admin/vis-bilder/seite-schnell.png)

Hier schaltest du Automatik, Winterpause, die Schwellen der Ventile sowie Nachtruhe und Invertieren der Pumpen. Der Haken Alle schreibt Ventilzeit und Wiederholungen in jedes Ventil.

### 8 Zeiten, Schwellen und Historie

![Schaltzeiten](admin/vis-bilder/seite-zeiten.png)

Schaltzeiten listet die geplanten Zeiten und ob sie an oder aus sind. Schwellen zeigt Wetter, Ventile und Pumpen, die Liste rollt weiter. Die Historie nennt die letzten Läufe und die Meldungen der Pumpen.

## Wenn etwas leer bleibt

Temperatur oder Regen zeigt keine Zahl: der Wetterdienst fehlt oder der Punkt ist nicht grün.

Der Kreis fehlt, obwohl ein Ventil läuft: Restzeit-Kreis für vis-2 fehlt, oder du hast den Kreis aus dem Muster genommen.

Uhr oder Datum fehlt: Zeit und Datum fehlt, oder du hast die Uhr aus dem Muster genommen.

Ein Feiertag wird übergangen: Feiertage fehlt, oder der Punkt ist nicht grün.

Die Karten der Regner fehlen: Vis-2 nach dem Update einmal neu starten.

Eine gelöschte Pumpe steht noch im Bild: den Adapter einmal neu starten. Die Karte wird dann aus der Ansicht genommen.
