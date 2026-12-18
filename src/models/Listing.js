const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Listing = sequelize.define('Listing', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: { notEmpty: true, len: [3, 150] },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: { notEmpty: true, len: [10, 5000] },
  },
  category: {
    type: DataTypes.ENUM(
      'tea_shop', 'medical', 'continental_cafe', 'restaurant', 'food_truck',
      'supermarket', 'furniture', 'shop_equipments', 'interior_design', 'other',
    ),
    allowNull: false,
    validate: {
      isIn: [[
        'tea_shop', 'medical', 'continental_cafe', 'restaurant', 'food_truck',
        'supermarket', 'furniture', 'shop_equipments', 'interior_design', 'other',
      ]],
    },
  },
  listing_type: {
    type: DataTypes.ENUM('sell', 'buy'),
    allowNull: false,
    validate: { isIn: [['sell', 'buy']] },
  },
  price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    validate: { min: 1 },
  },
  address: {
    type: DataTypes.STRING(300),
    allowNull: false,
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  pincode: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  furniture_included: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  loan_eligible: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    allowNull: false,
    defaultValue: 'pending',
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
}, {
  tableName: 'listings',
});

module.exports = Listing;
