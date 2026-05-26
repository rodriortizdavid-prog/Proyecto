var enableLog = false;

const cookie = `; ${document.cookie}`.split(`; log=`);
if (cookie.length === 2) {
    enableLog = cookie.pop().split(';').shift();
}

export var log = enableLog ? console.log.bind(window.console) : function() {};
