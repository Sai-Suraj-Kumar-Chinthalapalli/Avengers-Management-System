const express = require('express');

const logger = require('./middleware/logger');
const { authorization } = require('./middleware/authorization');

const app = express();


app.use(express.json());
app.use(logger);

// mounting importing from Routes folders
const avengerRoutes = require('./routes/avengerRoutes');
const missionRoutes = require('./routes/missionRoutes');
const villainRoutes = require('./routes/villainRoutes');



app.use('/api/avengers', avengerRoutes);
app.use('/api/missions', authorization, missionRoutes);
app.use('/api/villains', villainRoutes);


app.use((req, res) => {
    return res.status(404).json({
        message: "API endpoint not found"
    });
});


app.listen(3000, () => {
    console.log("S.H.I.E.L.D server running on port 3000");
});
