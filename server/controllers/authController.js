// server/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set in .env');
  }
  const expiresIn = process.env.JWT_EXPIRE || '7d';
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn });
}

function sendAuth(res, user, message = 'OK', status = 200) {
  const token = signToken(user._id);

  // Важно: чтобы пароль не утекал
  const safeUser = {
    id: user._id,
    email: user.email,
    name: user.name || '',
    role: user.role || 'user',
    isActive: user.isActive !== false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };

  return res.status(status).json({
    success: true,
    message,
    data: { user: safeUser, token }
  });
}

/**
 * POST /api/auth/register
 * body: { email, password, name?, role? }
 * Важно:
 * - role=admin разрешаем ТОЛЬКО первому пользователю (для демо/assign)
 */
exports.register = async (req, res) => {
  try {
    const { email, password, name = '', role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // проверка: существует ли уже
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }

    // роль
    let userRole = 'user';
    if (role === 'admin') {
      const count = await User.countDocuments();
      if (count === 0) {
        userRole = 'admin'; // первый пользователь может быть админом
      } else {
        return res.status(403).json({
          success: false,
          error: 'Cannot create admin users'
        });
      }
    }

    const user = await User.create({
      email: normalizedEmail,
      password,
      name: String(name || '').trim(),
      role: userRole,
      isActive: true
    });

    console.log(`✅ Registered: ${user.email} (${user.role})`);

    return sendAuth(res, user, 'User registered successfully', 201);
  } catch (err) {
    console.error('❌ Register error:', err);
    return res.status(500).json({
      success: false,
      error: 'Registration failed',
      message: err.message
    });
  }
};

/**
 * POST /api/auth/login
 * body: { email, password }
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email and password'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // select('+password') потому что у тебя password select:false
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        error: 'Account is deactivated'
      });
    }

    const ok = await user.comparePassword(String(password));
    if (!ok) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    console.log(`✅ Login: ${user.email} (${user.role})`);

    // важно: token подписываем по user._id
    return sendAuth(res, user, 'Login successful', 200);
  } catch (err) {
    console.error('❌ Login error:', err);
    return res.status(500).json({
      success: false,
      error: 'Login failed',
      message: err.message
    });
  }
};

/**
 * GET /api/auth/me
 * protect middleware добавит req.user
 */
exports.getMe = async (req, res) => {
  try {
    const u = req.user;
    return res.json({
      success: true,
      data: {
        id: u._id,
        email: u.email,
        name: u.name || '',
        role: u.role || 'user',
        isActive: u.isActive !== false,
        lastLogin: u.lastLogin
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: 'Failed to get user data',
      message: err.message
    });
  }
};

/**
 * PUT /api/auth/updatepassword
 * protect required
 * body: { currentPassword, newPassword }
 */
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide current and new password'
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const ok = await user.comparePassword(String(currentPassword));
    if (!ok) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    user.password = String(newPassword);
    await user.save(); // сработает pre('save') и захеширует

    const token = signToken(user._id);

    return res.json({
      success: true,
      message: 'Password updated successfully',
      data: { token }
    });
  } catch (err) {
    console.error('❌ Update password error:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to update password',
      message: err.message
    });
  }
};

/**
 * POST /api/auth/logout
 * На JWT logout обычно на фронте (удалить токен).
 * Оставляем endpoint для “красоты”.
 */
exports.logout = async (req, res) => {
  return res.json({
    success: true,
    message: 'Logout successful'
  });
};
