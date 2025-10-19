// routes/upload.js
import express from 'express';
import multer from 'multer';
import KnowledgeCard from '../models/KnowledgeCard.js';
import Activity from '../models/Activity.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Create uploads folder if doesn't exist
        import('fs').then(fs => {
            if (!fs.existsSync('uploads')) {
                fs.mkdirSync('uploads');
            }
        });
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /json|csv|txt|md/;
        const extname = allowedTypes.test(file.originalname.toLowerCase());
        
        if (extname) {
            cb(null, true);
        } else {
            cb(new Error('Only JSON, CSV, TXT, and MD files are allowed'));
        }
    }
});

// Process JSON file
function processJSON(content, filename) {
    const data = JSON.parse(content);
    const cards = [];
    
    if (Array.isArray(data)) {
        data.forEach(item => {
            cards.push({
                title: item.title || 'Untitled',
                type: filename.toLowerCase().includes('commit') ? 'commit' : 'docs',
                author: item.author || 'Unknown',
                date: item.date || new Date().toISOString().split('T')[0],
                summary: item.summary || item.message || 'No summary',
                tags: item.tags || ['imported'],
                sourceFile: filename
            });
        });
    } else {
        cards.push({
            title: data.title || filename,
            type: 'docs',
            author: data.author || 'Unknown',
            date: data.date || new Date().toISOString().split('T')[0],
            summary: data.summary || JSON.stringify(data),
            tags: data.tags || ['imported'],
            sourceFile: filename
        });
    }
    
    return cards;
}

// Process CSV file
function processCSV(content, filename) {
    const lines = content.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const cards = [];
    
    for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;
        
        const values = lines[i].split(',').map(v => v.trim());
        const row = {};
        
        headers.forEach((header, index) => {
            row[header.toLowerCase()] = values[index];
        });
        
        cards.push({
            title: row.title || 'Untitled',
            type: filename.toLowerCase().includes('commit') ? 'commit' : 'docs',
            author: row.author || 'Unknown',
            date: row.date || new Date().toISOString().split('T')[0],
            summary: row.summary || row.message || 'No summary',
            tags: row.tags ? row.tags.split(';') : ['imported'],
            sourceFile: filename
        });
    }
    
    return cards;
}

// Process text/markdown file
function processText(content, filename) {
    return [{
        title: filename,
        type: 'docs',
        author: 'Imported',
        date: new Date().toISOString().split('T')[0],
        summary: content.substring(0, 500) + (content.length > 500 ? '...' : ''),
        tags: ['documentation', 'imported'],
        sourceFile: filename
    }];
}

// Upload single file
router.post('/file', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        const fs = await import('fs');
        const content = fs.readFileSync(req.file.path, 'utf-8');
        
        let cards = [];
        
        if (req.file.originalname.endsWith('.json')) {
            cards = processJSON(content, req.file.originalname);
        } else if (req.file.originalname.endsWith('.csv')) {
            cards = processCSV(content, req.file.originalname);
        } else if (req.file.originalname.match(/\.(txt|md)$/)) {
            cards = processText(content, req.file.originalname);
        }
        
        // Save to database
        if (cards.length > 0) {
            await KnowledgeCard.insertMany(cards);
        }
        
        // Log activity
        await Activity.create({
            type: 'upload',
            action: 'Upload',
            detail: `Uploaded ${req.file.originalname} - Created ${cards.length} cards`,
            user: 'User'
        });
        
        res.json({
            filename: req.file.originalname,
            status: 'completed',
            cards_created: cards.length,
            message: `Successfully processed ${req.file.originalname} and created ${cards.length} knowledge cards`
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Upload multiple files
router.post('/files', upload.array('files', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }
        
        const fs = await import('fs');
        const results = [];
        
        for (const file of req.files) {
            try {
                const content = fs.readFileSync(file.path, 'utf-8');
                let cards = [];
                
                if (file.originalname.endsWith('.json')) {
                    cards = processJSON(content, file.originalname);
                } else if (file.originalname.endsWith('.csv')) {
                    cards = processCSV(content, file.originalname);
                } else if (file.originalname.match(/\.(txt|md)$/)) {
                    cards = processText(content, file.originalname);
                }
                
                if (cards.length > 0) {
                    await KnowledgeCard.insertMany(cards);
                }
                
                results.push({
                    filename: file.originalname,
                    status: 'completed',
                    cards_created: cards.length,
                    message: `Successfully processed ${file.originalname}`
                });
            } catch (error) {
                results.push({
                    filename: file.originalname,
                    status: 'failed',
                    cards_created: 0,
                    message: error.message
                });
            }
        }
        
        res.json(results);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;