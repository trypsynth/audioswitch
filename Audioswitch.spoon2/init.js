const output = {
	label: "output",
	all: () => hs.audiodevice.allOutputDevices(),
	current: () => hs.audiodevice.defaultOutputDevice(),
	makeDefault: device => device.setDefaultOutputDevice(),
	volume: device => device.volume,
	muted: device => device.muted
}
const input = {
	label: "input",
	all: () => hs.audiodevice.allInputDevices(),
	current: () => hs.audiodevice.defaultInputDevice(),
	makeDefault: device => device.setDefaultInputDevice(),
	volume: device => device.inputVolume,
	muted: device => device.inputMuted
}
const transportNames = {
	"aggregate": "Aggregate",
	"airplay": "AirPlay",
	"avb": "AVB",
	"bluetooth": "Bluetooth",
	"bluetooth-le": "Bluetooth",
	"display-port": "DisplayPort",
	"firewire": "FireWire",
	"hdmi": "HDMI",
	"pci": "PCI",
	"thunderbolt": "Thunderbolt",
	"usb": "USB",
	"virtual": "Virtual"
}

module.exports = {
	bindings: {
		previousOutput: { pressed: () => switchDevice(output, -1), message: "Previous output device" },
		nextOutput: { pressed: () => switchDevice(output, 1), message: "Next output device" },
		previousInput: { pressed: () => switchDevice(input, -1), message: "Previous input device" },
		nextInput: { pressed: () => switchDevice(input, 1), message: "Next input device" },
		toggleInputMute: { pressed: toggleInputMute, message: "Toggle input mute" },
		listOutputs: { pressed: () => listDevices(output), message: "List output devices" },
		listInputs: { pressed: () => listDevices(input), message: "List input devices" }
	},
	defaultHotkeys: {
		previousOutput: [["ctrl", "shift"], "["],
		nextOutput: [["ctrl", "shift"], "]"],
		previousInput: [["ctrl", "cmd", "shift"], "["],
		nextInput: [["ctrl", "cmd", "shift"], "]"],
		toggleInputMute: [["ctrl", "shift"], "m"],
		listOutputs: [["ctrl", "shift"], "l"],
		listInputs: [["ctrl", "cmd", "shift"], "l"]
	}
}

// hs.speech.announce() is silent for background apps like Hammerspoon, so VoiceOver users hear text through VoiceOver's AppleScript instead.
function speak(text) {
	if (hs.speech.isVoiceOverRunning) {
		const escaped = text.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")
		hs.osascript.applescript(`tell application "VoiceOver" to output "${escaped}"`)
		return
	}
	hs.speech.speak(text)
}

function switchDevice(kind, step) {
	const devices = kind.all()
	const currentID = kind.current()?.id
	const target = devices[devices.findIndex(device => device.id === currentID) + step]
	if (!target) return
	kind.makeDefault(target)
	speak(target.name)
}

function toggleInputMute() {
	const device = input.current()
	if (!device) return
	device.inputMuted = !device.inputMuted
	speak(device.inputMuted ? "Muted" : "Unmuted")
}

function currentDeviceReport(kind) {
	const device = kind.current()
	if (!device) return `No ${kind.label} device.`
	const volume = kind.volume(device)
	let res = `Current: ${device.name}`
	if (volume !== null && volume !== undefined) res += `, volume ${Math.round(volume * 100)}%`
	if (kind.muted(device)) res += ", muted"
	return `${res}.`
}

function deviceName(device) {
	const transport = transportNames[device.transportType]
	return transport ? `${device.name} (${transport})` : device.name
}

function listDevices(kind) {
	const devices = kind.all()
	const noun = devices.length === 1 ? "device" : "devices"
	speak(`${currentDeviceReport(kind)} ${devices.length} ${kind.label} ${noun}: ${devices.map(deviceName).join(", ")}.`)
}
