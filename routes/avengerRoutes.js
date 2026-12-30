const express = require('express');
const router = express.Router();
const { adminOnly } = require('../middleware/authorization');

const avengers = require('../data/avengers');


router.get('/', (req, res) => {

    const minPower = req.query.minPower;

    if (minPower !== undefined) {
        const power = Number(minPower);

        if (!Number.isFinite(power)) {
            return res.status(400).json({
                message: "minPower must be a valid number"
            });
        }

        const filteredAvengers = avengers.filter(
            avenger => avenger.power >= power
        );

        return res.status(200).json(filteredAvengers);
    }

    return res.status(200).json(avengers);
});


router.get('/active', (req, res) => {
    const activeAvengers = avengers.filter(
        p => p.status === "active"
    );

    return res.status(200).json(activeAvengers);
});

router.route('/:id')

    .get((req, res) => {
        const id = Number(req.params.id);

        const avenger = avengers.find(
            a => a.id === id
        );

        if (!avenger) {
            return res.status(404).json({
                message: "Avenger not found"
            });
        }

        return res.status(200).json(avenger);
    })

    .put((req, res) => {

        const id = Number(req.params.id);

        const index = avengers.findIndex(a => a.id === id);

        if (index === -1) {
            return res.status(404).json({
                message: "Avenger not found"
            });
        }

        const { name, power, status } = req.body;

        if (
            typeof name !== "string" ||
            name.trim() === "" ||
            typeof power !== "number" ||
            !Number.isFinite(power) ||
            power < 0 ||
            power > 100 ||
            !["active", "inactive"].includes(status)
        ) {
            return res.status(400).json({
                message: "Provide valid name, power and status"
            });
        }
        avengers[index] = {
            id,
            name: name.trim(),
            power,
            status
        };

        return res.status(200).json({
            message: "Avenger details replaced successfully",
            avenger: avengers[index]
        });
    })

    .patch((req, res) => {

        const id = Number(req.params.id);

        const index = avengers.findIndex(a => a.id === id);

        if (index === -1) {
            return res.status(404).json({
                message: "Avenger not found"
            });
        }

        const updates = req.body;

        const allowedFields = ["name", "power", "status"];

        const keys = Object.keys(updates);

        if (keys.length === 0) {
            return res.status(400).json({
                message: "No update properties provided"
            });
        }
        
        // Base Cases
        const invalidFields = keys.filter(
            key => !allowedFields.includes(key)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "Invalid properties",
                invalidFields
            });
        }

        if (
            updates.name !== undefined &&
            (typeof updates.name !== "string" || updates.name.trim() === "")
        ) {
            return res.status(400).json({
                message: "Name must be a non-empty string"
            });
        }

        if (
            updates.power !== undefined &&
            (
                typeof updates.power !== "number" ||
                !Number.isFinite(updates.power) ||
                updates.power < 0 ||
                updates.power > 100
            )
        ) {
            return res.status(400).json({
                message: "Power must be between 0 and 100"
            });
        }

        if (
            updates.status !== undefined &&
            !["active", "inactive"].includes(updates.status)
        ) {
            return res.status(400).json({
                message: "Status must be active or inactive"
            });
        }

        if (updates.name !== undefined) {
            updates.name = updates.name.trim();
        }

        Object.assign(avengers[index], updates);

        return res.status(200).json({
            message: "Avenger details updated successfully",
            avenger: avengers[index]
        });
    })

    .delete(adminOnly, (req, res) => {

        const id = Number(req.params.id);

        const index = avengers.findIndex(a => a.id === id);

        if (index === -1) {
            return res.status(404).json({
                message: "Avenger not found"
            });
        }

        const deletedAvenger = avengers.splice(index, 1)[0];

        return res.status(200).json({
            message: "Avenger removed successfully",
            avenger: deletedAvenger
        });
    });


router.post('/', (req, res) => {
    const { id, name, power, status } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Valid numeric ID is required"
        });
    }

    const exists = avengers.find(a => a.id === id);

    if (exists) {
        return res.status(409).json({
            message: "Avenger ID already exists"
        });
    }

    if (typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({
            message: "Valid name is required"
        });
    }

    if (
        typeof power !== "number" ||
        !Number.isFinite(power) ||
        power < 0 ||
        power > 100
    ) {
        return res.status(400).json({
            message: "Power must be between 0 and 100"
        });
    }

    if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
            message: "Status must be active or inactive"
        });
    }

    const newAvenger = {
        id,
        name: name.trim(),
        power,
        status
    };

    avengers.push(newAvenger);

    return res.status(201).json({
        message: "Avenger recruited successfully",
        avenger: newAvenger
    });
});



module.exports = router;