# Beregnungswerk

Read the list first. Then set up the valves, the schedule, the pump and the tank. Each step has a picture of the current page.

The visualization is a usable pattern. Adapt it to your own garden. In the vis editor you move cards, leave out what you do not need, and put in your own pictures. The data points stay the same.

## Install

Open **Adapters** in ioBroker. Search for Beregnungswerk, add an instance and start it. The dot next to the name must be green.

## Add these adapters first

Beregnungswerk itself comes next. The programs below are extra. The garden picture stays empty unless Vis 2 is running. The sprinkler cards ship with Beregnungswerk, so no extra program is required for them. In the supplied pattern, `vis-timeandweather` draws the clock and the date, and `vis-2-widgets-gauges` draws the remaining-time ring. If you remove the clock or the ring from the view, you can skip that program. Restart Vis 2 once so the windows arrive.

### How to add a program

1. Open **Adapters** on the left.
2. Type the name from the list into the search field.
3. Press the plus button and start the instance.
4. The dot next to the name must be green.

### These must be installed

| | Program | |
| --- | --- | --- |
| Web server | **Web server** | Shows the pages in the browser. It is often already there. Search name `web`. |
| Vis 2 | **Vis 2** | The large picture of the garden. Search name `vis-2`. |
| Sprinkler cards | **Sprinkler cards** | They ship with Beregnungswerk. No extra program is required. The weather symbols live in the adapter image folder. |
| Script engine | **Script engine** | Opens the valves at the right time. It ships with Beregnungswerk. The dot must be green. Search name `javascript`. |
| Holidays | **Holidays** | Stops watering on public holidays. Covers Germany, Austria, Switzerland and Italy. Search name `feiertage`. |

### For the supplied pattern

| | Program | |
| --- | --- | --- |
| Time and date | **Time and date** | Clock and date in the pattern. Search name `vis-timeandweather`. You can skip it if the view has no clock. |
| Remaining-time ring | **Remaining-time ring** | The ring on the running tile. Search name `vis-2-widgets-gauges`. You can skip it if the view has no ring. |

## So temperature and rain show a number

One weather service is enough. The simple choice is `open-meteo-weather`. It needs no account. If you already use `daswetter` or `weatherunderground`, keep that one.

**Open-Meteo Weather.** Temperature, humidity and rain. Search name `open-meteo-weather`.

## Only if you want a message on your phone

Otherwise leave the Messages tab alone. One service is enough.

- **WhatsApp.** Search name `whatsapp-cmb`. The older name is `whatsapp`.
- **Telegram.** Search name `telegram`.
- **Email.** Search name `email`.
- **Pushover.** Search name `pushover`.

## If your country is missing from Holidays

**Holidays international.** Use this instead of Holidays. Search name `public-holidays`.

When the dots are green, restart Beregnungswerk once. The garden picture is created on its own.

## How watering runs

It starts at the configured time. The valves run in order, lowest number first. With parallel mode off, one valve runs and the others wait. With parallel mode on, the selected valves run at the same time. The rest of the row waits until that group is finished.

Each valve stays open for the minutes set as duration. In one round every valve gets that single duration. If repeats is higher than 1, the same valve runs again in the next round. A short pause sits between two valves. When all rounds are done, the system stays quiet.

The total time of a valve is duration times repeats. While the valve runs, the ring on the tile shows how much of that time is left.

### A threshold can pause a valve

Moisture, temperature or the water level can pause a run. The valve closes. The remaining time stays where it is. It continues only when the threshold is clear again.

If the level falls below the lower value, the tank switches the selected pump on until the upper value is reached. The same valve then continues at the same point. The other valves wait.

If the threshold is already too high before the start, for example after too much rain, the whole round stays off. A single valve with a blocked threshold is skipped. The others keep running.

### What leaves a valve out

Repair: this valve stays closed and is skipped. The locked-valve list names it. Maintenance: the valve stays open so you can set the water jet and the angle. The time program skips it while that lasts. Night rest on the pump and the winter pause hold the start.

The Active switch on the pump lets the output follow the controller. With no watering, the output stays off. Invert on/off turns that signal around. The on-delay and the off-delay belong to the pump output and apply to the valves of that pump.

## How to set it up

Always press **Save** at the bottom left. Otherwise the next open shows the previous values again. In the pencil window, press **Apply** for the same reason.

### 1 The sprinklers

Tab **Valve selection**. One row per sprinkler, with a name and an object id. The name is shown on the tile. The pencil opens duration, repeats and the thresholds. Green is watered, red is not, white has no threshold. Orange is repair, light orange is maintenance.

### 2 The schedule

Tab **Schedule**. Leave the time-control switch on, or nothing waters on its own. The boxes are the weekdays. FT is the public holiday. Astro ties the time to sunrise or sunset. The winter pause holds the automatic run for the named period.

### 3 The pump

Tab **Pump control**. Active turns automatic mode on, and the output then follows the controller. The pencil opens the conditions. Valve-controlled picks the valves of this pump. If the box is clear, the first pump follows every valve. Extra control shows thresholds, an analog switch, flow and the timers. Current shows the output. Rows with no value stay closed, and the output status stays visible.

### 4 The message

Tab **Messages**. Leave everything off if you want no message. Otherwise turn one switch on and press **Test**. If the message arrives, the setup is right. It names the next start, the valve and a fault. The email subject is Irrigation.

### 5 The tank

Tab **Water tank**. Several tanks. The object id is the fill level. The pencil opens three cards. Control pump picks pumps from pump control; output and invert stay there. The lower value switches the pump on, the upper value switches it off. Display active places exactly one element into the vis editor: standard, own picture, water level or level gauge. The box then turns off again.

## How to read the garden picture

The picture is the pattern. Remove what you do not need in the vis editor. Put your own pictures in place of the supplied ones.

### 6 The overview

The picture for each day. At the top, the valves with name, moisture and switch. The on/off switch at the top left holds watering. Weather and sun sit on the right. Short status is at the bottom left, tank, pipe and pumps at the bottom right. The two buttons at the bottom right open Quick change and the history.

### 7 Quick change

Here you switch automatic mode, winter pause, the valve thresholds, and night rest plus invert for the pumps. The All box writes valve time and repeats into every valve.

### 8 Times, thresholds and history

Switch times lists the planned times and whether they are on or off. Thresholds shows weather, valves and pumps, and the list keeps scrolling. The history names the last runs and the pump messages.

## If something stays empty

Temperature or rain shows no number: the weather service is missing, or the dot is not green.

The ring is missing while a valve runs: the remaining-time ring for vis-2 is missing, or you removed the ring from the pattern.

Clock or date is missing: Time and date is missing, or you removed the clock from the pattern.

A public holiday is skipped: Holidays is missing, or the dot is not green.

The sprinkler cards are missing: restart Vis 2 once after the update.

A deleted pump is still in the picture: restart the adapter once. The card is then removed from the view.

## Changelog

### 0.2.25

- Stopping the adapter also switches configured pumps off. stopEngine is always available to the engine.
- Startup no longer stops when a state subscription does not return a promise.

### 0.2.24

- The engine reads the instance configuration once at start. Runtime paths follow the current instance.

### 0.2.23

- Messages can include every active valve. The mode switch says Manual, and the tank help text is corrected.

### 0.2.22

- A new install has no preset place or instance paths. The JavaScript adapter is optional. Loop membership comes from each valve.

### 0.2.21

- Installing the adapter replaces an older stock view, including the Winterpause name and the current valve header.

### 0.2.20

- The view uses the name Winterpause, the same name as the schedule tab.

### 0.2.19

- A new system gets the current view: on/off text, winter pause, pipe and valve states. The stock pattern is refreshed. Foreign inputs and outputs stay out.

## License

Copyright (c) 2026 Jochen-Lip <jochen.lip@gmail.com>

MIT License. The full text is in [LICENSE](LICENSE).
