'use strict';
var path = require('path');
var _ = require('lodash');

var hm = require('../websync/hostmanager'),
    rmd = require('../websync/rsyncmetadata'),
    ndt = require('../node-directory-tree');

module.exports = function(io){

    var tm = require('../websync/taskmanager')(io);

    return {
        getTasks: function(req, res) {
            var tasks = tm.tasks();
            res.json(tasks);
            console.log('Returning tasks! (' + tasks.length + ')');
        },
        postTask: function(req, res) {
            var task = tm.saveTask(req.body);
            if (task) {
                return res.json(task);
            }
            return res.status(200).send('OK');
        },
        deleteTask: function(req, res) {
            var removed = tm.removeTask(req.params.id);
            if (!removed) {
                return res.status(404).send('Task not found');
            }
            return res.status(200).send('OK');
        },
        runTask: function(req, res) {
            var task = tm.findTask(req.params.id);
            if (!task) {
                return res.status(404).send('Task not found');
            }
            tm.runTask(req.params.id);
            return res.status(200).send('OK');
        },
        testTask: function(req, res) {
            var task = tm.findTask(req.params.id);
            if (!task) {
                return res.status(404).send('Task not found');
            }
            tm.testTask(req.params.id);
            return res.status(200).send('OK');
        },
        cancelTask: function (req, res) {
            var task = tm.findTask(req.params.id);
            if (!task) {
                return res.status(404).send('Task not found');
            }
            tm.cancelTask(req.params.id);
            return res.status(200).send('OK');
        },
        getFlags: function(req, res) {
            res.json(rmd.flags);
        },
        getDirectoryStructure: function(req, res) {
            if (!req.body || !req.body.path) {
                return res.status(400).send('Path is required');
            }
            var requestedPath = _.isString(req.body.path) ? req.body.path : req.body.path.toString();
            var resolvedPath = path.resolve(requestedPath);
            var result = ndt.directoryTreeSync(resolvedPath, [], false);
            if (!result) {
                return res.status(404).send('Path not found or not accessible');
            }
            var childrenOfDirSortedByType = _.sortBy(result.children, 'type');
            return res.json(childrenOfDirSortedByType);
        },
        getHosts: function(req, res) {
            var hosts = hm.hosts();
            res.json(hosts);
            console.log('Returning hosts! (' + hosts.length + ')');
        },
        postHost: function(req, res) {
            var host = hm.saveHost(req.body);
            if (host) {
                return res.json(host);
            }
            return res.status(200).send('OK');
        },
        deleteHost: function(req, res) {
            var removed = hm.removeHost(req.params.id);
            if (!removed) {
                return res.status(404).send('Host not found');
            }
            return res.status(200).send('OK');
        }
    };
};
