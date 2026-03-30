/**
 * Created by sander.struijk on 10.07.14.
 */
'use strict';

var spawn = require('child_process').spawn;

var _ = require('lodash');
_.str = require('underscore.string');
_.mixin(_.str.exports());

//Required packages
//sshpass && ssh-copy-id

module.exports = function (io) {

    io.on('connection', function (socket) {
        socket.on('sshcopyid', function (data) {
            _sshCopyId(data.id, data.username, data.password, data.host, data.port);
        });
    });

    function _trimOutput(line){
        line = _.trim(line, '\n');
        line = _.strRight(line, '/usr/local/bin/ssh-copy-id: ');
        return line;
    }

    function _command(hostId, args){
        var child = spawn('sshpass', args);
        child.stdout.on('data', function (data) {
            io.emit('host.progress.' + hostId, _trimOutput(data));
        });
        child.stdout.on('end', function (data) {
            io.emit('host.finished.' + hostId, _trimOutput(data));
        });
        child.stderr.on('data', function (data) {
            io.emit('host.error.' + hostId, _trimOutput(data));
        });
    }

    function _sshCopyId(hostId, username, password, host, port) {
        console.info('Trying to copy ssh id to target: ' + host + ' as: ' + username);
        var sshCopyIdArgs = port
            ? ['-p', port, username + '@' + host]
            : [username + '@' + host];
        _command(hostId, ['-p', password, 'ssh-copy-id'].concat(sshCopyIdArgs));
    }
};