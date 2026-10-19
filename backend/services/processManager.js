const { uePath, amfPath, gnbPath0, gnbPath1, binaryPath } = require("../config/path");
const chalk = require("chalk")
const stripAnsi =  require("strip-ansi");
const { run } = require("./commandRunner");
const path = require('path');
const websocketManager = require('../src/websocket/websocketManager')

const processes = {
	gnb0: null,
	gnb1: null,
	ue: null,
};

const status = {
	gnb0: "stopped",
	gnb1: "stopped",
	ue: "stopped",
};

let handoverTriggered = false;

function recomputeStatuses() {
	const prevStatus = { ...status };

	const gnb0Running = Boolean(processes.gnb0);
	const gnb1Running = Boolean(processes.gnb1);
	const ueRunning = Boolean(processes.ue);

	// UE status
	if (!ueRunning) {
		status.ue = "stopped";
	} else if (gnb0Running || gnb1Running) {
		status.ue = "connected";
	} else {
		status.ue = "running";
	}

	// Reset handover flag if both gNBs are stopped
	if (!gnb0Running && !gnb1Running) {
		handoverTriggered = false;
	}

	if (!gnb0Running) {
		status.gnb0 = "stopped";
	}
	if (!gnb1Running) {
		status.gnb1 = "stopped";
	}

	if (gnb0Running && gnb1Running) {
		if (ueRunning) {
			if (handoverTriggered) {
				status.gnb1 = "connected";
				status.gnb0 = "queue";
			} else {
				status.gnb0 = "connected";
				status.gnb1 = "queue";
			}
		} else {
			if (handoverTriggered) {
				status.gnb1 = "running";
				status.gnb0 = "queue";
			} else {
				status.gnb0 = "running";
				status.gnb1 = "queue";
			}
		}
	} else if (gnb0Running) {
		status.gnb0 = ueRunning ? "connected" : "running";
	} else if (gnb1Running) {
		status.gnb1 = ueRunning ? "connected" : "running";
	}

	// Broadcast any changes to connected WebSocket clients
	for (const key of ["gnb0", "gnb1", "ue"]) {
		if (status[key] !== prevStatus[key]) {
			console.log(chalk.cyan(`[STATUS CHANGE] ${key}: ${prevStatus[key]} -> ${status[key]}`));
			websocketManager.broadcast({
				type: "status",
				process: key,
				status: status[key],
			});
		}
	}
}

function triggerHandover() {
	handoverTriggered = !handoverTriggered;
	console.log(chalk.magenta(`[HANDOVER] State toggled. Active cell: ${handoverTriggered ? 'gNB Cell 2 (gnb1)' : 'gNB Cell 1 (gnb0)'}`));
	recomputeStatuses();
	return {
		success: true,
		handoverTriggered,
		activeGnb: handoverTriggered ? "gnb1" : "gnb0",
		status: { ...status },
	};
}

async function startGNB0() {

	if (processes.gnb0) {
		return {
			status: status.gnb0,
			message: "gNB0 is already running",
		};
	}

	const child = run(
		"sudo",
		[
			path.join(binaryPath, "nr-softmodem"),
			"-O",
			gnbPath0,
			"--rfsim",
			"--telnetsrv",
			"--telnetsrv.listenaddr", "127.0.0.1",
			"--telnetsrv.listenport", "9090",
			"--telnetsrv.shrmod", "ci",
			"--gNBs.[0].min_rxtxtime",
			"6",
			"--rfsimulator.[0].serveraddr", "127.0.0.1",
			//"--log_config.ASN1_debug"
		],

	);

	processes.gnb0 = child;
	if (!processes.gnb1) {
		handoverTriggered = false;
	}
	recomputeStatuses();

	child.stdout.on("data", (data) => {
		// const text = data.toString();
		const text = stripAnsi(data.toString());
		console.log(chalk.yellowBright("GNB0 STDOUT: ", text))

		websocketManager.broadcast({
			type: "log",
			process: "gnb0",
			stream: "stdout",
			message: text,
		});
	});

	child.stderr.on("data", (data) => {
		const msg = stripAnsi(data.toString());
		console.log(chalk.yellowBright("GNB0 STDERR: ", msg))

		websocketManager.broadcast({
			type: "log",
			process: "gnb0",
			stream: "stderr",
			message: data.toString(),
		});
	});

	child.on("close", (code) => {

		console.log(chalk.yellowBright(`GNB0 exited with code ${code}`));

		processes.gnb0 = null;
		recomputeStatuses();

	});

	child.on("error", (err) => {

		console.error("GNB0 ERR: ", err.message);

		processes.gnb0 = null;
		recomputeStatuses();

	});

	return {
		status: status.gnb0,
		message: "gNB0 started successfully",
	};

}

async function stopGNB0() {

	if (!processes.gnb0) {

		return {
			status: status.gnb0,
			message: "gNB0 is not running",
		};

	}

	websocketManager.broadcast({
		type: "status",
		process: "gnb0",
		status: "stopping",
	});

	processes.gnb0.kill("SIGINT");
	processes.gnb0 = null;
	recomputeStatuses();

	return {
		status: "stopping",
		message: "Stopping gNB0",
	};

}

async function startGNB1() {

	if (processes.gnb1) {
		return {
			status: status.gnb1,
			message: "gNB1 is already running",
		};
	}

	const child = run(
		"sudo",
		[
			path.join(binaryPath, "nr-softmodem"),
			"-O",
			gnbPath1,
			"--rfsim",
			"--telnetsrv",
			"--telnetsrv.listenaddr", "127.0.0.1",
			"--telnetsrv.listenport", "9091",
			"--telnetsrv.shrmod", "ci",
			"--gNBs.[0].min_rxtxtime",
			"6",
			"--rfsimulator.[0].serveraddr", "127.0.0.1",
			// "--log_config.ASN1_debug"
		],

	);

	processes.gnb1 = child;
	recomputeStatuses();

	child.stdout.on("data", (data) => {
		// const text = data.toString();
		const text = stripAnsi(data.toString());
		console.log(chalk.yellowBright("GNB1 STDOUT: ", text))

		websocketManager.broadcast({
			type: "log",
			process: "gnb1",
			stream: "stdout",
			message: text,
		});
	});

	child.stderr.on("data", (data) => {
		const msg = stripAnsi(data.toString());
		console.log(chalk.yellowBright("GNB1 STDERR: ", msg))

		websocketManager.broadcast({
			type: "log",
			process: "gnb1",
			stream: "stderr",
			message: data.toString(),
		});
	});

	child.on("close", (code) => {

		console.log(chalk.yellowBright(`GNB1 exited with code ${code}`));

		processes.gnb1 = null;
		recomputeStatuses();

	});

	child.on("error", (err) => {

		console.error("GNB1 ERR: ", err.message);

		processes.gnb1 = null;
		recomputeStatuses();

	});

	return {
		status: status.gnb1,
		message: "gNB1 started successfully",
	};

}

async function stopGNB1() {

	if (!processes.gnb1) {

		return {
			status: status.gnb1,
			message: "gNB1 is not running",
		};

	}

	websocketManager.broadcast({
		type: "status",
		process: "gnb1",
		status: "stopping",
	});

	processes.gnb1.kill("SIGINT");
	processes.gnb1 = null;
	recomputeStatuses();

	return {
		status: "stopping",
		message: "Stopping gNB1",
	};

}

function getGNB0Status() {
	return status.gnb0;
}

function getGNB1Status() {
	return status.gnb1;
}

function getUEStatus() {
	return status.ue;
}


async function startUE() {

	if (processes.ue) {
		return {
			status: status.ue,
			message: "UE is already running",
		};
	}

	const child = run(
		"sudo",
		[
			path.join(binaryPath, "nr-uesoftmodem"),
			"-O",
			uePath,
			"-r", "106",
			"--numerology", "1", "--band", "78", "-C", "3619200000",
			"--rfsim",
			"--uicc0.imsi", "999700000000001",
			"--rfsimulator.[0].serveraddr", "server"
			],
	);

	processes.ue = child;
	recomputeStatuses();

	child.stdout.on("data", (data) => {
		const msg = stripAnsi(data.toString());
		console.log(chalk.yellowBright("UE STDOUT: ", msg))

		websocketManager.broadcast({
			type: "log",
			process: "ue",
			stream: "stdout",
			message: data.toString(),
		});
	});


	child.stderr.on("data", (data) => {

		console.log(chalk.yellowBright("UE STDERR: ", data.toString()))

		websocketManager.broadcast({
			type: "log",
			process: "ue",
			stream: "stderr",
			message: data.toString(),
		});
	});

	child.on("close", (code) => {

		console.log(chalk.yellowBright(`UE exited with code ${code}`));

		processes.ue = null;
		recomputeStatuses();

	});

	child.on("error", (err) => {

		console.error("UE ERR:", err.message);

		processes.ue = null;
		recomputeStatuses();

	});

	return {
		status: status.ue,
		message: "UE started successfully",
	};

}

async function stopUE() {

	if (!processes.ue) {

		return {
			status: status.ue,
			message: "UE is not running",
		};

	}
	websocketManager.broadcast({
		type: "status",
		process: "ue",
		status: "stopping",
	});

	processes.ue.kill("SIGINT");
	processes.ue = null;
	recomputeStatuses();

	return {
		status: "stopping",
		message: "Stopping UE",
	};

}
module.exports = {
	startGNB0, stopGNB0, startGNB1, stopGNB1, getGNB0Status, getGNB1Status, startUE, stopUE, getUEStatus,
	triggerHandover
}


