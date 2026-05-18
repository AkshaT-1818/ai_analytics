const express = require('express');
const Employee = require('../models/Employee');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/search', authMiddleware, async (req, res) => {
    try {
        const { department } = req.query;
        const employees = await Employee.find({ department: new RegExp(department, 'i') });
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/', authMiddleware, async (req, res) => {
    try {
        const { name, email, department, skills, performanceScore, experience } = req.body;
        if (performanceScore === undefined || performanceScore === null) {
            return res.status(400).json({ error: 'Performance score is required' });
        }
        let employee = await Employee.findOne({ email });
        if (employee) return res.status(400).json({ error: 'Email already exists' });
        
        employee = new Employee({ name, email, department, skills, performanceScore, experience });
        await employee.save();
        res.status(201).json({ message: 'Employee stored successfully', employee });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', authMiddleware, async (req, res) => {
    try {
        const employees = await Employee.find();
        res.json(employees);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

router.put('/:id', authMiddleware, async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(employee);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        await Employee.findByIdAndDelete(req.params.id);
        res.json({ message: 'Employee removed successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
