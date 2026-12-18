const User = require('./User');
const Listing = require('./Listing');

User.hasMany(Listing, { foreignKey: 'user_id', as: 'listings' });
Listing.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });

// Export all models — add new models here as the project grows
const models = {
  User,
  Listing,
};

module.exports = models;
