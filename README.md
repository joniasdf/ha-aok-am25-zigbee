# A-OK AM25 Zigbee roller blinds in Home Assistant

Set **end limits without the RF remote**, fix inverted position and opposite-facing motors, and fine-tune two blinds so they stop at the same height.

This repo is a Zigbee2MQTT external converter, a Home Assistant dashboard, and jog scripts that were verified on an A-OK AM25 battery roller motor on **7 December 2026**.

---

## Device

| | |
|---|---|
| Product | A-OK AM25 Zigbee battery roller motor |
| Zigbee2MQTT model | `TS0301_cover_1` |
| `zigbeeModel` | `TS0301` |
| Manufacturer | `_TZE210_m6lwazh9` |
| Motor firmware | 1.1.4 |
| Tested with | Zigbee2MQTT 2.14.4 |

The official A-OK workflow uses an RF remote to set travel limits. The upstream Zigbee2MQTT converter for this model does **not** expose those limit commands. The external converter in this repo adds them.

## Findings (verified 7 Dec 2026)

- **DP16 `cover_limit` works.** Options: `set_up`, `set_down`, `delete_up`, `delete_down`, `delete_both`. The motor jogs (a short confirmation twitch) when the command is accepted. You can set end limits from Home Assistant or Zigbee2MQTT — no RF remote required.
- **DP107 `click_control` does *not* step the motor.** In the original dashboard these buttons were labelled *Askel (moottori)* (“motor step”). They actually **toggle the motor between jog (step) mode and continuous mode**. The motor jogs to confirm the change. In the example dashboard they are now labelled **Tilan vaihto** (“mode toggle”).
- If a motor only moves **one notch per command**, it is in jog mode. Press **Tilan vaihto** once to return it to continuous travel. A low battery can also force jog mode (A-OK manual).
- Zigbee2MQTT option **`invert_cover: true`** was needed: the motor reports position inverted. After this, Home Assistant “open” / slider 100 % means the blind is rolled up (you can see out the window) and “closed” / 0 % means it is down.
- Side-by-side motors are often mounted facing opposite directions, so one of them runs the wrong way. Set **`reverse_direction: back`** on that motor, then test with a short jog up before you set limits.

## Pairing

1. Charge the motor first if needed (USB-C). **Fast red flashing** means low battery (below about **6.2 V**); pairing will fail until it is charged.
2. Turn the motor **power switch on**.
3. Press **PROG** five times, about once per second, and **hold the fifth press for 3–5 seconds** until the LED flashes green.
4. Permit join in Zigbee2MQTT and wait for the device to appear as `TS0301_cover_1`.

## Install the converter

1. Copy [`external_converters/am25_limit.mjs`](external_converters/am25_limit.mjs) to your Zigbee2MQTT data directory:

   `/config/zigbee2mqtt/external_converters/am25_limit.mjs`

   (On Home Assistant OS that path is inside the Zigbee2MQTT add-on config share.)

2. In `configuration.yaml` (Zigbee2MQTT), enable external JavaScript converters (**Zigbee2MQTT 2.11+**):

   ```yaml
   advanced:
     enable_external_js: true
   ```

3. Restart Zigbee2MQTT. The device should gain `cover_limit`, `click_control`, and `reverse_direction` entities.

4. In the device settings, set `invert_cover: true` if open/closed or the position slider is backwards. If one of two facing motors runs the wrong way, set `reverse_direction` to `back` on that one only.

To revert, delete the converter file, set `enable_external_js` back to `false`, and restart Zigbee2MQTT.

## Set the end limits

Use the dashboard jog buttons (or the scripts) — not `click_control` — to move the blind:

1. Make sure the motor is in **continuous** mode (if it only creeps one notch, toggle mode once).
2. Drive the blind to the **top** stop you want, then press Stop.
3. Send `cover_limit` = `set_up`. The motor should jog to confirm.
4. Drive the blind to the **bottom** stop, then press Stop.
5. Send `cover_limit` = `set_down`. The motor should jog to confirm.
6. Repeat for the other blind and use the short jog buttons so both sit at the same height.

`delete_both` (or `delete_up` / `delete_down`) clears limits. Limit commands do not move the blind to a stored position; they store the current position.

## Dashboard and jog scripts

Example files use generic entity ids — **replace them with your own** (`cover.verho_vasen`, `cover.verho_oikea`, and the matching `sensor.*_battery`, `select.*_cover_limit`, `select.*_click_control`, `select.*_reverse_direction`, and `script.verho_*` entities):

- [`dashboard/verhot.yaml`](dashboard/verhot.yaml) — Lovelace dashboard (`url_path`: `verhot-ohjaus`) with open / stop / close, small and large jogs, limit buttons, and mode toggle.
- [`scripts/verho_jog.yaml`](scripts/verho_jog.yaml) — eight scripts (`script.verho_{vasen,oikea}_{pieni,iso}_{ylos,alas}`): `open_cover` or `close_cover`, delay **400 ms** (small) or **1500 ms** (large), then `stop_cover`, `mode: single`.

Import the scripts under **Settings → Automations & scenes → Scripts**, or merge the YAML into `scripts.yaml`. Add the dashboard as a new Lovelace dashboard (YAML mode) or paste the view into an existing one, then edit the entity ids.

---

## Suomeksi

Tämä repositorio auttaa ottamaan **A-OK AM25** -Zigbee-rullaverhomoottorin käyttöön Home Assistantissa ja Zigbee2MQTT:ssä **ilman RF-kaukosäädintä**. Mukana on Z2M:n ulkoinen muunnin, esimerkkinäkymä ja ryömintäskriptit. Testattu **7.12.2026**, moottorin ohjelmisto **1.1.4**, Zigbee2MQTT **2.14.4**.

### Mitä selvisi

- **DP16 `cover_limit` toimii.** Arvot `set_up`, `set_down`, `delete_up`, `delete_down` ja `delete_both` asettavat tai poistavat raja-asennot. Moottori nytkähtää kuittaukseksi. Rajat saa asetettua ilman kaukosäädintä.
- **DP107 `click_control` ei askella moottoria.** Näkymässä nämä napit olivat aluksi nimellä *Askel (moottori)*. Ne **vaihtavat moottorin jog-tilan (yksi pykälä per komento) ja jatkuvan ajon välillä**. Moottori nytkähtää kuittaukseksi. Esimerkkinäkymässä napit ovat nyt nimellä **Tilan vaihto**.
- Jos verho liikkuu vain **yhden pykälän** per komento, se on jog-tilassa. Paina **Tilan vaihto** kerran. Matala akku voi myös pakottaa jog-tilan (A-OK:n ohje).
- Zigbee2MQTT:n asetus **`invert_cover: true`** oli tarpeen, koska moottori ilmoittaa asennon väärin päin. Sen jälkeen “auki” / liukusäädin 100 % tarkoittaa, että verho on ylhäällä rullalla, ja “kiinni” / 0 % että se on alhaalla.
- Vierekkäiset moottorit ovat usein vastakkain, jolloin toinen pyörii väärään suuntaan. Aseta sille **`reverse_direction: back`** ja kokeile ensin lyhyttä askelta ylös.

### Paritus

1. Lataa moottori tarvittaessa USB-C:llä. **Nopea punainen vilkunta** tarkoittaa matalaa akkua (alle noin **6,2 V**).
2. Kytke moottorin virtakytkin päälle.
3. Paina **PROG** viisi kertaa, noin kerran sekunnissa, ja **pidä viides painallus 3–5 sekuntia**, kunnes merkkivalo vilkkuu vihreänä.
4. Avaa Zigbee2MQTT:ssä liittyminen ja odota, että laite ilmestyy mallina `TS0301_cover_1`.

### Muuntimen asennus

1. Kopioi [`external_converters/am25_limit.mjs`](external_converters/am25_limit.mjs) polkuun `/config/zigbee2mqtt/external_converters/`.
2. Zigbee2MQTT:n `configuration.yaml`-tiedostoon (versiosta **2.11** alkaen):

   ```yaml
   advanced:
     enable_external_js: true
   ```

3. Käynnistä Zigbee2MQTT uudelleen.
4. Aseta laitekohtaisesti `invert_cover: true`, jos suunta on väärin, ja `reverse_direction: back` sille moottorille, joka pyörii väärään suuntaan.

### Rajojen asetus

1. Varmista, että moottori on **jatkuvassa ajossa** (jos se ryömii vain yhden pykälän, vaihda tilaa kerran).
2. Aja verho **yläasentoon** ryömintänapeilla ja paina Seis.
3. Lähetä `cover_limit` = `set_up`. Moottorin pitäisi nytkähtää.
4. Aja verho **ala-asentoon** ja paina Seis.
5. Lähetä `cover_limit` = `set_down`.
6. Toista toiselle verholle ja tasaa korkeudet lyhyillä ryömintäaskelilla.

### Näkymä ja skriptit

Esimerkkitiedostojen entiteettitunnukset (`cover.verho_vasen`, `cover.verho_oikea` ja vastaavat) kannattaa vaihtaa omiin. Pieni askel kestää **400 ms**, isompi **1500 ms**, sitten `stop_cover`.

---

## License

MIT — see [LICENSE](LICENSE).
