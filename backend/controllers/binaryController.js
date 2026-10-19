const processManager = require("../services/processManager");
const {exec} = require("child_process");

exports.startgnb0 = async (req, res) => {
  try {
    const result = await processManager.startGNB0();

    return res.status(200).json({
      success: true,
      message: result.message,
      status: result.status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.stopgnb0 = async (req, res) => {
  try {
    const result = await processManager.stopGNB0();

    return res.status(200).json({
      success: true,
      message: result.message,
      status: result.status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.statusgnb0 = (req, res) => {
  try {
    const status = processManager.getGNB0Status();

    return res.status(200).json({
      success: true,
      status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.startgnb1 = async (req, res) => {
  try {
    const result = await processManager.startGNB1();

    return res.status(200).json({
      success: true,
      message: result.message,
      status: result.status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.stopgnb1 = async (req, res) => {
  try {
    const result = await processManager.stopGNB1();

    return res.status(200).json({
      success: true,
      message: result.message,
      status: result.status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.statusgnb1 = (req, res) => {
  try {
    const status = processManager.getGNB1Status();

    return res.status(200).json({
      success: true,
      status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.startue = async (req, res) => {
  try {
    const result = await processManager.startUE();

    return res.status(200).json({
      success: true,
      message: result.message,
      status: result.status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.stopue = async (req, res) => {
  try {
    const result = await processManager.stopUE();

    return res.status(200).json({
      success: true,
      message: result.message,
      status: result.status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.statusue = (req, res) => {
  try {
    const status = processManager.getUEStatus();

    return res.status(200).json({
      success: true,
      status,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.corestart = (req,res)=>{
  const cmd = `
    sudo systemctl start open5gs-amfd &&
    sudo systemctl start open5gs-upfd &&
    sudo systemctl start open5gs-smfd
  `
  try{
    exec(cmd,(err, stdout, stderr)=>{
      if(err){
        return res.json({
          success: false,
          error: err.message
        })
      }
      if(stderr){
        return res.json({
          success: false,
          error: stderr
        })
      }
      return res.json({
        success: true
      })
    })
  } catch(e){
    return res.json({
      success: false,
      error: e.message
    })
  }
}

exports.corestop = (req,res)=>{
  const cmd = `
    sudo systemctl stop open5gs-amfd &&
    sudo systemctl stop open5gs-upfd &&
    sudo systemctl stop open5gs-smfd
  `
  try{
    exec(cmd,(err, stdout, stderr)=>{
      if(err){
        return res.json({
          success: false,
          error: err.message
        })
      }
      if(stderr){
        return res.json({
          success: false,
          error: stderr
        })
      }
      return res.json({
        success: true
      })
    })
  } catch(e){
    return res.json({
      success: false,
      error: e.message
    })
  }
}

exports.handover = (req, res) => {
  const result = processManager.triggerHandover();
  // If active cell is now gnb1, command was sent from gnb0 (port 9090).
  // If active cell is gnb0, command can be sent to port 9091 (or fallback 9090).
  const port = result.activeGnb === 'gnb1' ? '9090' : '9091';
  const cmd = `echo "ci trigger_n2_ho 1,1" | nc -q 1 127.0.0.1 ${port}`;
  try {
    exec(cmd, (err, stdout, stderr) => {
      if (err) {
        console.warn("Handover telnet command note:", err.message);
        return res.json({
          success: true,
          message: "Handover triggered (telnet command note: " + err.message + ")",
          output: stdout || err.message,
          state: result
        });
      }
      return res.json({
        success: true,
        output: stdout,
        state: result
      });
    });
  } catch (e) {
    return res.json({
      success: true,
      message: "Handover state triggered",
      error: e.message,
      state: result
    });
  }
};