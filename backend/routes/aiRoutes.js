const express = require('express');
const axios = require('axios');
const authMiddleware = require('../middleware/authMiddleware');
const Employee = require('../models/Employee');
const router = express.Router();

router.post('/recommend', authMiddleware, async (req, res) => {
    try {
        const { employeeId } = req.body;
        let employeesData = "";
        
        if (employeeId) {
            const employee = await Employee.findById(employeeId);
            if (!employee) return res.status(404).json({ error: 'Employee not found' });
            employeesData = JSON.stringify(employee);
        } else {
            const employees = await Employee.find();
            employeesData = JSON.stringify(employees);
        }

        const prompt = `You are an HR AI assistant. Analyze the following employee data and provide: 1. Promotion recommendations 2. Employee ranking 3. Training suggestions 4. Performance feedback. Format your response cleanly. Data: ${employeesData}`;

        const response = await axios.post(
            'https://openrouter.ai/api/v1/chat/completions',
            {
                model: 'openai/gpt-3.5-turbo', // Note: Make sure the model is correct based on OpenRouter or OpenAI
                messages: [{ role: 'user', content: prompt }]
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.AI_API_KEY}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'http://localhost:5173', // Recommended for OpenRouter
                    'X-Title': 'Employee Perf System'
                }
            }
        );

        res.json({ recommendation: response.data.choices[0].message.content });
    } catch (err) {
        console.error("AI Route Error:", err.response ? err.response.data : err.message);
        res.status(500).json({ error: 'AI recommendation failed' });
    }
});

module.exports = router;
