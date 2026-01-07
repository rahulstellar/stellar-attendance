const noticeService = require('../services/noticeService');

// @desc    Get all notices
// @route   GET /api/notices
// @access  Private
const getNotices = async (req, res) => {
    try {
        const notices = await noticeService.getAllNotices();
        res.json(notices);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create notice
// @route   POST /api/notices
// @access  Private/Admin
const createNotice = async (req, res) => {
    try {
        const { content } = req.body;

        const notice = await noticeService.createNotice({
            content,
            createdBy: req.user.id || req.user._id
        });

        res.status(201).json(notice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete notice
// @route   DELETE /api/notices/:id
// @access  Private/Admin
const deleteNotice = async (req, res) => {
    try {
        const notice = await noticeService.findNoticeById(req.params.id);

        if (notice) {
            await noticeService.deleteNotice(req.params.id);
            res.json({ message: 'Notice removed' });
        } else {
            res.status(404).json({ message: 'Notice not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getNotices, createNotice, deleteNotice };
