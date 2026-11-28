---
title: "Robotic Hand Capstone"
draft: true
summary: "Built the electronics, embedded controls, and operator software that remotely operated and monitored a hydraulic robotic hand."
cover: images/operator-console-telemetry.jpg
coverAlt: "DARTWIC operator console showing the hydraulic schematic and live telemetry"
badges: ["robotics", "hydraulics", "electronics", "embedded controls", "DARTWIC"]
updated: 2026-09-10
organization: "Texas A&M University and Los Alamos National Laboratory"
role: "Electronics, controls, and software lead"
period: "August 2025 – May 2026"
subtitle: "Remote operation and real-time monitoring for a robust hydraulic robotic hand."
---

![DARTWIC hydraulic operator console and live telemetry](./images/operator-console-telemetry.jpg)

*DARTWIC operator console during hydraulic testing. The schematic provides control and state visibility while telemetry tracks the live system response.*

## Background

This Texas A&M capstone, completed in collaboration with Los Alamos National Laboratory, developed a robust hydraulically actuated robotic hand for hazardous manual work. The broader application was remote work in the Hanford Vitrification Plant waste-cleanup environment, where human access can be unsafe. The hand needed to grip and operate hand-held tools while tolerating the vibration and impacts that come with field work.

The mechanical and hydraulic subsystems made the hand move. My responsibility was to make the system operable from a distance: command the hydraulic valves, acquire pressure data, show the hand's state to an operator, and keep the system safe when communications failed.

## My contribution

I led the electronics, controls, and software subsystem from requirements through full-scale hydraulic testing. The work connected the operator console to the hydraulic power system through a purpose-built hand controller.

- Defined the controls requirements for real-time remote operation, hand open/close demonstrations, and live system-state visibility.
- Designed and assembled the DACS Box hand controller around an Arduino, Ethernet interface, relay board, and analog data-acquisition hardware.
- Wrote the embedded controller firmware and Modbus TCP interface that translated network commands into solenoid-valve control and returned telemetry to the operator.
- Configured the DARTWIC operator console, including the Modbus client, hydraulic schematic, live pressure display, and Python automations for higher-level cylinder controls.
- Integrated and tested the complete controls stack with the hydraulic system.

## Electronics and hand controller

The DACS Box served as the hand-side controller. It received network commands from the operator console, switched the hydraulic solenoid valves, measured sensor signals, and published the resulting data back over Ethernet.

- **Valve control:** eight mechanical relays drove eight 12 V, 1 A single-acting solenoid valves.
- **Data acquisition:** the controller supported eight 16-bit external analog channels and three 10-bit Arduino analog channels. The final test configuration monitored hydraulic pressure transducers with 0-5 V outputs and 0-500 PSIG ranges.
- **Network interface:** an Ethernet module connected the Arduino-based controller to the operator console.
- **Fail-safe behavior:** a watchdog timer applied configured relay fallback states whenever the controller lost communications.

![DARTWIC controls automation and Modbus tasks](./images/operator-console-tasks.jpg)

*The DARTWIC task view shows the Python control automation alongside the Modbus read/write tasks that linked the console to the hand controller.*

## Controls and software

I implemented the hand controller as a Modbus TCP server. Coil registers carried the live relay commands and watchdog fallback settings; input registers returned analog voltages and actual relay states. This replaced an earlier custom TCP/JSON approach with a more reliable, debuggable interface.

On the operator side, I adapted DARTWIC, my data-acquisition and controls software, to operate the hand:

- A Modbus TCP client wrote coil commands for the relays and read pressure registers from the controller.
- The hydraulic schematic provided individual valve controls and visual feedback for the hand and power unit.
- Python task automations translated operator-level open/close commands into the required valve sequences for individual cylinders.
- The control and data tasks ran at more than 5 Hz, with the final integration setup operating at roughly 64 Hz.

## Integration and validation

I verified each relay, active analog-input path, telemetry channel, and watchdog behavior before the final hydraulic integration. During the full-scale test, the operator console controlled the hydraulic cylinders in real time while displaying live pressure data from the hand system.

That validation established the complete path from an operator command in DARTWIC, through Modbus TCP and the DACS Box, to the hydraulic solenoids, with pressure telemetry returned to the console for monitoring.
