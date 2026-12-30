const express = require('express');
const router = express.Router();

const missions = require('../data/missions');
const avengers = require('../data/avengers');

router.get('/', (req, res) => {
    const { status } = req.query;

    if (status) {
        const filteredMissions = missions.filter(
            mission => mission.status === status
        );

        return res.status(200).json(filteredMissions);
    }

    return res.status(200).json(missions);
});

router.get('/:id', (req, res) => {
    const id = Number(req.params.id);

    const mission = missions.find(m => m.id === id);

    if (!mission) {
        return res.status(404).json({
            message: "Mission not found"
        });
    }

    return res.status(200).json(mission);
});

router.post('/', (req, res) => {
    const { id, name, location, difficulty, status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Valid mission ID is required"
        });
    }

    const exists = missions.find(m => m.id === id);

    if (exists) {
        return res.status(409).json({
            message: "Mission ID already exists"
        });
    }

    if (
        typeof name !== "string" || name.trim() === "" ||
        typeof location !== "string" || location.trim() === ""
    ) {
        return res.status(400).json({
            message: "Valid mission name and location are required"
        });
    }

    if (!["low", "medium", "high", "extreme"].includes(difficulty)) {
        return res.status(400).json({
            message: "Invalid mission difficulty"
        });
    }

    if (!["pending", "ongoing", "completed"].includes(status)) {
        return res.status(400).json({
            message: "Invalid mission status"
        });
    }

    const newMission = {
        id,
        name: name.trim(),
        location: location.trim(),
        difficulty,
        status,
        assignedAvengers: []
    };

    missions.push(newMission);

    return res.status(201).json({
        message: "Mission created successfully",
        mission: newMission
    });
});

router.patch('/:id/status', (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    const mission = missions.find(m => m.id === id);

    if (!mission) {
        return res.status(404).json({
            message: "Mission not found"
        });
    }

    if (!["pending", "ongoing", "completed"].includes(status)) {
        return res.status(400).json({
            message: "Invalid mission status"
        });
    }

    mission.status = status;

    return res.status(200).json({
        message: "Mission status updated successfully",
        mission
    });
});

router.post('/:id/assign', (req, res) => {
    const missionId = Number(req.params.id);
    const { avengerId } = req.body;

    const mission = missions.find(m => m.id === missionId);

    if (!mission) {
        return res.status(404).json({
            message: "Mission not found"
        });
    }

    if (!Number.isInteger(avengerId)) {
        return res.status(400).json({
            message: "Valid Avenger ID is required"
        });
    }

    const avenger = avengers.find(a => a.id === avengerId);

    if (!avenger) {
        return res.status(404).json({
            message: "Avenger not found"
        });
    }

    if (avenger.status !== "active") {
        return res.status(400).json({
            message: "Cannot assign an inactive Avenger"
        });
    }

    if (mission.status === "completed") {
        return res.status(409).json({
            message: "Cannot assign Avenger to a completed mission"
        });
    }

    if (mission.assignedAvengers.includes(avengerId)) {
        return res.status(409).json({
            message: "Avenger is already assigned to this mission"
        });
    }

    mission.assignedAvengers.push(avengerId);

    return res.status(200).json({
        message: "Avenger assigned successfully",
        mission
    });
});

router.delete('/:id', (req, res) => {
    const id = Number(req.params.id);

    const index = missions.findIndex(m => m.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Mission not found"
        });
    }

    const deletedMission = missions.splice(index, 1)[0];

    return res.status(200).json({
        message: "Mission deleted successfully",
        mission: deletedMission
    });
});

module.exports = router;