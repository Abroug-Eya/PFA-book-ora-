const express = require("express");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const router = express.Router();
const User = require("../Back_end/User");

// Charger les variables d'environnement
require("dotenv").config();

// ── Configuration du transporteur email ──────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// Vérifier la connexion SMTP au démarrage
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Connexion SMTP échouée :", error.message);
  } else {
    console.log("✅ Serveur SMTP prêt — les emails seront envoyés aux vraies boîtes");
  }
});

// ── Fonction utilitaire : envoyer email OTP ──────────────────────────────────
async function sendOtpEmail(toEmail, otpCode, firstName = "là") {
  const mailOptions = {
    from: process.env.SMTP_FROM || '"ISSAT-BIB" <noreply@issat-bib.edu>',
    to: toEmail,
    subject: "🔐 Votre code de réinitialisation - ISSAT-BIB",
    text: `Bonjour ${firstName},

Vous avez demandé une réinitialisation de mot de passe pour votre compte ISSAT-BIB.

Votre code de vérification à 6 chiffres est : ${otpCode}

Ce code expire dans 10 minutes.

Si vous n'avez pas fait cette demande, ignorez cet email.

— L'équipe de sécurité ISSAT-BIB`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h2 style="color: #27ae60; text-align: center;">🔐 Réinitialisation ISSAT-BIB</h2>
        <p>Bonjour <strong>${firstName}</strong>,</p>
        <p>Vous avez demandé une réinitialisation de mot de passe.</p>
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <p style="margin: 0; color: #666; font-size: 14px;">Votre code de vérification</p>
          <p style="margin: 10px 0; font-size: 32px; font-weight: bold; color: #27ae60; letter-spacing: 8px;">${otpCode}</p>
          <p style="margin: 0; color: #999; font-size: 12px;">Expire dans 10 minutes</p>
        </div>
        <p style="color: #666; font-size: 14px;">Si vous n'avez pas fait cette demande, vous pouvez ignorer cet email en toute sécurité.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">— L'équipe de sécurité ISSAT-BIB</p>
      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`📧 Email OTP envoyé à ${toEmail} | Message ID: ${info.messageId}`);
  return info;
}

// ═════════════════════════════════════════════════════════════════════════════
// ║  ⭐ NOUVEAU : Email de bienvenue à l'inscription                        ║
// ═════════════════════════════════════════════════════════════════════════════
async function sendWelcomeEmail(toEmail, firstName, userRole, department) {
  const roleLabel = userRole === "student" ? "Étudiant" : "Professeur";

  const mailOptions = {
    from: process.env.SMTP_FROM || '"ISSAT-BIB" <noreply@issat-bib.edu>',
    to: toEmail,
    subject: "🎓 Bienvenue sur ISSAT-BIB ! Votre compte est créé",
    text: `Bonjour ${firstName} !

Bienvenue sur ISSAT-BIB — votre plateforme académique.

Voici les détails de votre compte :
• Nom : ${firstName}
• Rôle : ${roleLabel}
• Département : ${department}

Ce que vous pouvez faire maintenant :
✓ Accéder aux livres et supports de cours
✓ Télécharger les anciens examens et ressources d'étude
✓ Uploader des cours et contenus académiques
✓ Suggérer de nouveaux livres à la bibliothèque
✓ Gérer votre profil académique

Connectez-vous dès maintenant : http://localhost:3000/pages/login.html

— L'équipe ISSAT-BIB`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">

        <!-- Header -->
        <div style="background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); padding: 40px 30px; text-align: center;">
          <div style="font-size: 3rem; margin-bottom: 10px;">✨</div>
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">Bienvenue sur ISSAT-BIB !</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 16px;">Votre compte a été créé avec succès 🎉</p>
        </div>

        <!-- Body -->
        <div style="padding: 35px 30px;">
          <p style="font-size: 16px; color: #333; line-height: 1.6;">Bonjour <strong>${firstName}</strong>,</p>
          <p style="font-size: 15px; color: #555; line-height: 1.6;">Nous sommes ravis de vous accueillir sur <strong>ISSAT-BIB</strong>, votre plateforme académique dédiée.</p>

          <!-- Info Card -->
          <div style="background: #f8f9fa; border-radius: 10px; padding: 20px; margin: 25px 0; border-left: 4px solid #27ae60;">
            <h3 style="margin: 0 0 15px; color: #27ae60; font-size: 16px;">📋 Détails de votre compte</h3>
            <table style="width: 100%; font-size: 14px; color: #555;">
              <tr>
                <td style="padding: 6px 0; width: 120px;"><strong>Nom</strong></td>
                <td style="padding: 6px 0;">${firstName}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0;"><strong>Rôle</strong></td>
                <td style="padding: 6px 0;">${roleLabel}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0;"><strong>Département</strong></td>
                <td style="padding: 6px 0;">${department}</td>
              </tr>
            </table>
          </div>

          <!-- Features -->
          <h3 style="color: #333; font-size: 16px; margin: 25px 0 15px;">🚀 Ce que vous pouvez faire</h3>
          <div style="display: grid; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 12px; padding: 12px; background: #f0fff4; border-radius: 8px;">
              <span style="font-size: 20px;">📚</span>
              <span style="color: #555; font-size: 14px;">Accéder aux livres et supports de cours</span>
            </div>
            <div style="display: flex; align-items: center; gap: 12px; padding: 12px; background: #f0fff4; border-radius: 8px;">
              <span style="font-size: 20px;">📥</span>
              <span style="color: #555; font-size: 14px;">Télécharger les anciens examens et ressources</span>
            </div>
            <div style="display: flex; align-items: center; gap: 12px; padding: 12px; background: #f0fff4; border-radius: 8px;">
              <span style="font-size: 20px;">📤</span>
              <span style="color: #555; font-size: 14px;">Uploader vos propres cours et contenus</span>
            </div>
            <div style="display: flex; align-items: center; gap: 12px; padding: 12px; background: #f0fff4; border-radius: 8px;">
              <span style="font-size: 20px;">💡</span>
              <span style="color: #555; font-size: 14px;">Suggérer de nouveaux livres à la bibliothèque</span>
            </div>
          </div>

          <!-- CTA Button -->
          <div style="text-align: center; margin: 30px 0;">
            <a href="http://127.0.0.1:5000/Front_end/User/html/login.html" style="display: inline-block; background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%); color: white; text-decoration: none; padding: 14px 35px; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 15px rgba(39,174,96,0.3);">
              🔐 Se connecter maintenant
            </a>
          </div>

          <p style="font-size: 13px; color: #888; text-align: center; margin-top: 20px;">
            Si vous n'avez pas créé ce compte, ignorez cet email.
          </p>
        </div>

        <!-- Footer -->
        <div style="background: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #eee;">
          <p style="margin: 0; color: #999; font-size: 12px;">— L'équipe ISSAT-BIB ✨</p>
          <p style="margin: 5px 0 0; color: #bbb; font-size: 11px;">Plateforme académique ISSAT-Bibliothèque</p>
        </div>
      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`🎉 Email de bienvenue envoyé à ${toEmail} | Message ID: ${info.messageId}`);
  return info;
}

// ── INSCRIPTION (avec email de bienvenue) ────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      userRole,
      department,
      level,
      specialization,
      phone,
    } = req.body;

    // Champs obligatoires
    if (!firstName || !lastName || !email || !password || !userRole || !department) {
      return res.status(400).json({
        success: false,
        message: "Champs obligatoires manquants",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Cet email existe déjà",
      });
    }

    // Validation selon le rôle
    if (userRole === "student" && !level) {
      return res.status(400).json({
        success: false,
        message: "Le niveau est requis pour les étudiants",
      });
    }

    if (userRole === "professor" && !specialization) {
      return res.status(400).json({
        success: false,
        message: "La spécialisation est requise pour les professeurs",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      userRole,
      department,
      level: userRole === "student" ? level : undefined,
      specialization: userRole === "professor" ? specialization : undefined,
      phone,
    });

    // ⭐ ENVOYER L'EMAIL DE BIENVENUE (sans bloquer la réponse)
    try {
      await sendWelcomeEmail(email, firstName, userRole, department);
    } catch (emailErr) {
      console.error("Erreur envoi email de bienvenue :", emailErr);
      // On ne bloque pas l'inscription si l'email échoue
    }

    res.status(201).json({
      success: true,
      message: "Inscription réussie ! Un email de bienvenue vous a été envoyé.",
    });
  } catch (error) {
    console.error("Erreur inscription :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

// ── CONNEXION ────────────────────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({
      email: { $regex: new RegExp(`^${username}$`, "i") },
    });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Email ou mot de passe invalide" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Email ou mot de passe invalide" });
    }
    res.json({
      success: true,
      message: "Connexion réussie",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        department: user.department,
        level: user.level,
        userRole: user.userRole,
      },
    });
  } catch (error) {
    console.error("Erreur connexion :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

// ── ROUTES PROFIL ────────────────────────────────────────────────────────────
router.get("/profile/:email", async (req, res) => {
  try {
    const user = await User.findOne({
      email: { $regex: new RegExp(`^${req.params.email}$`, "i") },
    }).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userRole: user.userRole,
        department: user.department,
        level: user.level,
        specialization: user.specialization,
        phone: user.phone,
        createdAt: user.createdAt,
        score: user.score,
      },
    });
  } catch (error) {
    console.error("Erreur récupération profil :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

router.put("/profile/:email", async (req, res) => {
  try {
    const { firstName, lastName, phone, department, level } = req.body;
    const email = req.params.email.toLowerCase();

    if (req.body.email && req.body.email.toLowerCase() !== email) {
      const existing = await User.findOne({
        email: { $regex: new RegExp(`^${req.body.email}$`, "i") },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: "Email déjà utilisé par un autre compte",
        });
      }
    }

    const updates = {};
    if (firstName !== undefined) updates.firstName = firstName.trim();
    if (lastName !== undefined) updates.lastName = lastName.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (department !== undefined) updates.department = department;
    if (level !== undefined) updates.level = level;
    if (req.body.email !== undefined) updates.email = req.body.email.toLowerCase();

    const user = await User.findOneAndUpdate(
      { email: { $regex: new RegExp(`^${email}$`, "i") } },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    res.json({
      success: true,
      message: "Profil mis à jour avec succès",
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userRole: user.userRole,
        department: user.department,
        level: user.level,
        specialization: user.specialization,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error("Erreur mise à jour profil :", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((e) => e.message).join(", "),
      });
    }
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

router.put("/profile/:email/password", async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const email = req.params.email.toLowerCase();

    const user = await User.findOne({
      email: { $regex: new RegExp(`^${email}$`, "i") },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Le mot de passe actuel est incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ success: true, message: "Mot de passe mis à jour avec succès" });
  } catch (error) {
    console.error("Erreur changement mot de passe :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

// ── TOUS LES UTILISATEURS (ADMIN) ────────────────────────────────────────────
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// ═════════════════════════════════════════════════════════════════════════════
// ║  ⭐ ADMIN USER MANAGEMENT — NEW ROUTES                                    ║
// ═════════════════════════════════════════════════════════════════════════════

// ── GET SINGLE USER (ADMIN) ─────────────────────────────────────────────────
router.get("/admin/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }
    res.json({ success: true, user });
  } catch (error) {
    console.error("Erreur récupération utilisateur admin :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

// ── UPDATE USER (ADMIN) ────────────────────────────────────────────────────
router.put("/admin/users/:id", async (req, res) => {
  try {
    const { firstName, lastName, email, userRole, department, level, specialization, phone, score } = req.body;
    const userId = req.params.id;

    // Check if user exists
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    // Check email uniqueness if changed
    if (email && email.toLowerCase() !== existingUser.email.toLowerCase()) {
      const emailTaken = await User.findOne({
        email: { $regex: new RegExp(`^${email}$`, "i") },
        _id: { $ne: userId }
      });
      if (emailTaken) {
        return res.status(400).json({ success: false, message: "Cet email est déjà utilisé" });
      }
    }

    const updates = {};
    if (firstName !== undefined) updates.firstName = firstName.trim();
    if (lastName !== undefined) updates.lastName = lastName.trim();
    if (email !== undefined) updates.email = email.toLowerCase().trim();
    if (userRole !== undefined) updates.userRole = userRole;
    if (department !== undefined) updates.department = department.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (score !== undefined) updates.score = parseInt(score) || 0;

    // Handle role-specific fields
    if (userRole === "student") {
      if (level !== undefined) updates.level = level.trim();
      updates.specialization = undefined;
    } else if (userRole === "professor") {
      if (specialization !== undefined) updates.specialization = specialization.trim();
      updates.level = undefined;
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      success: true,
      message: "Utilisateur mis à jour avec succès",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Erreur mise à jour utilisateur admin :", error);
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: Object.values(error.errors).map((e) => e.message).join(", "),
      });
    }
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

// ── DELETE USER (ADMIN) ────────────────────────────────────────────────────
router.delete("/admin/users/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur suppression utilisateur :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

// ── UPDATE USER SCORE (ADMIN) ──────────────────────────────────────────────
router.patch("/admin/users/:id/score", async (req, res) => {
  try {
    const { score } = req.body;
    const userId = req.params.id;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { score: parseInt(score) || 0 } },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    res.json({ success: true, message: "Score mis à jour", user });
  } catch (error) {
    console.error("Erreur mise à jour score :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
});

// ── ROUTE TEST ───────────────────────────────────────────────────────────────
router.get("/test", (req, res) => {
  res.json({ success: true, message: "Le serveur fonctionne" });
});

// ── STOCKAGE OTP EN MÉMOIRE ──────────────────────────────────────────────────
const otpStore = new Map();

// ── MOT DE PASSE OUBLIÉ (envoi vrai email) ───────────────────────────────────
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Aucun compte trouvé avec cet email." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email.toLowerCase(), {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    try {
      await sendOtpEmail(email, otp, user.firstName);
    } catch (emailErr) {
      console.error("Échec envoi email :", emailErr);
    }

    res.json({ success: true, message: "Code de réinitialisation envoyé." });
  } catch (err) {
    console.error("Erreur mot de passe oublié :", err);
    res.status(500).json({ success: false, message: "Erreur serveur." });
  }
});

// ── VÉRIFICATION OTP ─────────────────────────────────────────────────────────
router.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  const record = otpStore.get(email.toLowerCase());

  if (!record) {
    return res.status(400).json({
      success: false,
      message: "Aucune demande trouvée. Demandez un nouveau code.",
    });
  }
  if (Date.now() > record.expiresAt) {
    otpStore.delete(email.toLowerCase());
    return res.status(400).json({
      success: false,
      message: "Code expiré. Demandez-en un nouveau.",
    });
  }
  if (record.otp !== otp) {
    return res
      .status(400)
      .json({ success: false, message: "Code incorrect. Réessayez." });
  }

  record.verified = true;
  res.json({ success: true, message: "Code vérifié." });
});

// ── RÉINITIALISATION MOT DE PASSE ────────────────────────────────────────────
router.post("/reset-password", async (req, res) => {
  try {
    const { email, password } = req.body;
    const record = otpStore.get(email.toLowerCase());

    if (!record || !record.verified) {
      return res
        .status(400)
        .json({ success: false, message: "Veuillez d'abord vérifier votre code." });
    }

    const hashed = await bcrypt.hash(password, 10);
    await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { password: hashed }
    );

    otpStore.delete(email.toLowerCase());
    res.json({ success: true, message: "Mot de passe mis à jour avec succès." });
  } catch (err) {
    console.error("Erreur réinitialisation :", err);
    res.status(500).json({ success: false, message: "Erreur serveur." });
  }
});

module.exports = router;
