// A-OK AM25 Zigbee battery roller motor (Tuya TS0301, manufacturer _TZE210_m6lwazh9).
// Extends the upstream Zigbee2MQTT TS0301_cover_1 definition with:
//   DP16  cover_limit    — set or clear end limits (works without an RF remote)
//   DP107 click_control  — toggles jog (step) mode vs continuous mode; does NOT step the motor
// Findings verified 2026-12-07 on firmware 1.1.4 with Zigbee2MQTT 2.14.4.
import * as exposes from "zigbee-herdsman-converters/lib/exposes";
import * as tuya from "zigbee-herdsman-converters/lib/tuya";

const e = exposes.presets;
const ea = exposes.access;

export default {
    fingerprint: tuya.fingerprint("TS0301", ["_TZE210_m6lwazh9"]),
    model: "TS0301_cover_1",
    vendor: "Tuya",
    description: "Cover motor",
    extend: [tuya.modernExtend.tuyaBase({dp: true})],
    options: [exposes.options.invert_cover()],
    exposes: [
        e.battery(),
        tuya.exposes.coverPosition(),
        e.enum("reverse_direction", ea.STATE_SET, ["forward", "back"]).withDescription("Reverse the motor direction"),
        e
            .enum("cover_limit", ea.STATE_SET, ["set_up", "set_down", "delete_up", "delete_down", "delete_both"])
            .withDescription("Set current position as the limit position")
            .withCategory("config"),
        e.enum("click_control", ea.STATE_SET, ["up", "down"]).withDescription("Toggle jog (step) mode vs continuous mode (does not step the motor)"),
    ],
    meta: {
        tuyaDatapoints: [
            [1, "state", tuya.valueConverter.coverAction],
            [2, "position", tuya.valueConverter.coverPosition],
            [3, "position", tuya.valueConverter.coverPosition],
            [5, "reverse_direction", tuya.valueConverterBasic.lookup({forward: tuya.enum(0), back: tuya.enum(1)})],
            [13, "battery", tuya.valueConverter.raw],
            [16, "cover_limit", tuya.valueConverter.coverLimit],
            [107, "click_control", tuya.valueConverter.clickControl],
        ],
    },
};
