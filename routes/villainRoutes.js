const express = require('express');
const router = express.Router();

const villains = require('../data/villains');
const { adminOnly } = require('../middleware/authorization');

router.get('/', (req, res) => {
    const { minThreat } = req.query;

    if (minThreat !== undefined) {
        const threat = Number(minThreat);

        if (!Number.isFinite(threat)) {
            return res.status(400).json({
                message: "minThreat must be a valid number"
            });
        }

        const filteredVillains = villains.filter(
            villain => villain.threatLevel >= threat
        );

        return res.status(200).json(filteredVillains);
    }

    return res.status(200).json(villains);
});

router.get('/wanted', (req, res) => {
    const wantedVillains = villains.filter(
        villain => villain.captured === false
    );

    return res.status(200).json(wantedVillains);
});

router.get('/:id', (req, res) => {
    const id = Number(req.params.id);

    const villain = villains.find(v => v.id === id);

    if (!villain) {
        return res.status(404).json({
            message: "Villain not found"
        });
    }

    return res.status(200).json(villain);
});

router.post('/', (req, res) => {
    const { id, name, threatLevel, captured } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Valid villain ID is required"
        });
    }

    if (villains.some(v => v.id === id)) {
        return res.status(409).json({
            message: "Villain ID already exists"
        });
    }

    if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({
            message: "Valid villain name is required"
        });
    }

    if (
        typeof threatLevel !== "number" ||
        !Number.isFinite(threatLevel) ||
        threatLevel < 0 ||
        threatLevel > 100
    ) {
        return res.status(400).json({
            message: "Threat level must be between 0 and 100"
        });
    }

    if (typeof captured !== "boolean") {
        return res.status(400).json({
            message: "Captured must be a boolean"
        });
    }

    const newVillain = {
        id,
        name: name.trim(),
        threatLevel,
        captured
    };

    villains.push(newVillain);

    return res.status(201).json({
        message: "Villain registered successfully",
        villain: newVillain
    });
});

router.patch('/:id/capture', (req, res) => {
    const id = Number(req.params.id);

    const villain = villains.find(v => v.id === id);

    if (!villain) {
        return res.status(404).json({
            message: "Villain not found"
        });
    }

    if (villain.captured) {
        return res.status(409).json({
            message: "Villain is already captured"
        });
    }

    villain.captured = true;

    return res.status(200).json({
        message: "Villain captured successfully",
        villain
    });
});

router.delete('/:id', adminOnly, (req, res) => {
    const id = Number(req.params.id);

    const index = villains.findIndex(v => v.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: "Villain not found"
        });
    }

    const deletedVillain = villains.splice(index, 1)[0];

    return res.status(200).json({
        message: "Villain deleted successfully",
        villain: deletedVillain
    });
});

module.exports = router;