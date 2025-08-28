const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Route inscription
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Tous les champs sont requis' });
    }

    const newUser = await pool.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *',
      [name, email, password]
    );

    res.status(201).json({ message: 'Utilisateur inscrit avec succès', user: newUser.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});


app.post('/api/login', async (req, res) => {
    try {
      const { email, password } = req.body;
  
      // Vérifie que email et password sont fournis
      if (!email || !password) {
        return res.status(400).json({ message: 'Email et mot de passe requis' });
      }
  
      // Recherche utilisateur dans la base
      const userQuery = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      const user = userQuery.rows[0];
  
      if (!user) {
        return res.status(401).json({ message: 'Utilisateur non trouvé' });
      }
  
      // Vérification simple (idéalement, il faut hasher le mdp)
      if (user.password !== password) {
        return res.status(401).json({ message: 'Mot de passe incorrect' });
      }
  
      // Succès
      res.json({ message: 'Connexion réussie', user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur serveur' });
    }
  });
  

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Serveur backend sur http://localhost:${PORT}`);
});
