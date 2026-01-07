const userService = require('../services/userService');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers('employee');
        // Remove passwords from response
        const safeUsers = users.map(user => {
            const { password, ...rest } = user;
            return { ...rest, _id: user.id };
        });
        res.json(safeUsers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res) => {
    try {
        const { username, password, name, email, batch } = req.body;

        // Check if user exists (username or email)
        const userByUsername = await userService.findUserByUsername(username);
        if (userByUsername) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        const userByEmail = await userService.findUserByEmail(email);
        if (userByEmail) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        // Generate employee ID 
        // Note: For Firestore, we need a better way to generate sequential IDs or use random.
        // For now, we will fetch all employees to find the last ID. This is not efficient for large scale but fine for now.
        const employees = await userService.getAllUsers('employee');
        // Sort in memory to find max
        let maxId = 0;
        employees.forEach(u => {
            if (u.employeeId && u.employeeId.startsWith('EMP')) {
                const numPart = parseInt(u.employeeId.replace('EMP', ''));
                if (!isNaN(numPart) && numPart > maxId) {
                    maxId = numPart;
                }
            }
        });

        const nextId = maxId + 1;
        const employeeId = `EMP${String(nextId).padStart(3, '0')}`;

        const user = await userService.createUser({
            employeeId,
            username,
            password,
            name,
            email,
            batch: batch || 'N/A',
            role: 'employee'
        });

        res.status(201).json({
            _id: user.id,
            employeeId: user.employeeId,
            username: user.username,
            name: user.name,
            email: user.email,
            batch: user.batch
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
    try {
        const user = await userService.findUserById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const updates = {};
        if (req.body.name) updates.name = req.body.name;
        if (req.body.email) updates.email = req.body.email;
        if (req.body.username) updates.username = req.body.username;
        if (req.body.batch) updates.batch = req.body.batch;
        if (req.body.password) updates.password = req.body.password;

        const updatedUser = await userService.updateUser(user.id, updates);

        res.json({
            _id: updatedUser.id,
            employeeId: updatedUser.employeeId,
            username: updatedUser.username,
            name: updatedUser.name,
            email: updatedUser.email,
            batch: updatedUser.batch
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await userService.findUserById(req.params.id);

        if (user) {
            await userService.deleteUser(user.id);
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getUsers, createUser, updateUser, deleteUser };
