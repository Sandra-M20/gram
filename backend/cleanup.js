const { exec } = require('child_process');

// Kill all Node processes
const killProcesses = () => {
  exec('taskkill /f /im node.exe', (err) => {
    if (err) console.log('No Node processes to kill');
    else console.log('Terminated all Node processes');
  });
};

// Reset server ports
const resetPorts = () => {
  exec('net stop winnat && net start winnat', (err) => {
    if (err) console.error('Port reset failed:', err);
    else console.log('Network ports reset');
  });
};

// Run both
killProcesses();
resetPorts();
