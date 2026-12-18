const { Op } = require('sequelize');
const Listing = require('../models/Listing');
const User = require('../models/User');
const categories = new Set([
  'tea_shop', 'medical', 'continental_cafe', 'restaurant', 'food_truck',
  'supermarket', 'furniture', 'shop_equipments', 'interior_design', 'other',
]);
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
const isValidId = (id) => Number.isSafeInteger(Number(id)) && Number(id) > 0;
const publicAttributes = [
  'id', 'title', 'description', 'category', 'listing_type', 'price', 'city', 'state',
  'furniture_included', 'loan_eligible', 'createdAt',
];
const reviewAttributes = [...publicAttributes, 'status'];

const parseBoolean = (value) => value === true || value === 'true';

exports.listListings = async (req, res) => {
  try {
    const { category, type, search } = req.query;
    const where = {};

    if (category && !categories.has(category)) {
      return res.status(400).json({ detail: ['Unsupported listing category.'] });
    }
    if (type && !['sell', 'buy'].includes(type)) {
      return res.status(400).json({ detail: ['Listing type must be sell or buy.'] });
    }
    if (search && (typeof search !== 'string' || search.length > 100)) {
      return res.status(400).json({ detail: ['Search must be 100 characters or fewer.'] });
    }

    if (category) where.category = category;
    if (type) where.listing_type = type;
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
        { state: { [Op.iLike]: `%${search}%` } },
      ];
    }

    where.status = 'approved';

    const { rows: listings, count } = await Listing.findAndCountAll({
      where,
      attributes: publicAttributes,
      order: [['createdAt', 'DESC']],
      limit: 100,
    });

    return res.status(200).json({ listings, total: count });
  } catch (error) {
    console.error('List listings error:', error);
    return res.status(500).json({ detail: ['Unable to load listings.'] });
  }
};

exports.listPendingListings = async (req, res) => {
  try {
    const { rows: listings, count } = await Listing.findAndCountAll({
      where: { status: 'pending' },
      attributes: reviewAttributes,
      include: [{ model: User, as: 'owner', attributes: ['id', 'full_name'] }],
      order: [['createdAt', 'ASC']],
      limit: 100,
    });

    return res.status(200).json({ listings, total: count });
  } catch (error) {
    console.error('List pending listings error:', error);
    return res.status(500).json({ detail: ['Unable to load pending listings.'] });
  }
};

exports.getListing = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ detail: ['Listing ID must be a positive integer.'] });
    }

    const listing = await Listing.findByPk(req.params.id, {
      attributes: publicAttributes,
    });

    if (!listing) {
      return res.status(404).json({ detail: ['Listing not found.'] });
    }

    if (listing.status !== 'approved') {
      return res.status(404).json({ detail: ['Listing not found.'] });
    }

    return res.status(200).json({ listing });
  } catch (error) {
    console.error('Get listing error:', error);
    return res.status(500).json({ detail: ['Unable to load listing.'] });
  }
};

exports.createListing = async (req, res) => {
  try {
    if (!req.user.kyc_verified) {
      return res.status(403).json({ detail: ['Complete KYC verification before posting a listing.'] });
    }

    const {
      title, description, category, listing_type, price, address, city, state, pincode,
      furniture_included, loan_eligible,
    } = req.body || {};
    const numericPrice = Number(price);

    if (!hasText(title) || !hasText(description) || !category || !listing_type
      || !Number.isFinite(numericPrice) || numericPrice <= 0
      || !hasText(address) || !hasText(city) || !hasText(state)
      || !hasText(pincode) || !/^\d{6}$/.test(pincode.trim())) {
      return res.status(400).json({ detail: ['Complete all required listing fields with a valid price.'] });
    }

    const listing = await Listing.create({
      title: title.trim(),
      description: description.trim(),
      category,
      listing_type,
      price: numericPrice,
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      furniture_included: parseBoolean(furniture_included),
      loan_eligible: parseBoolean(loan_eligible),
      user_id: req.user.id,
    });

    return res.status(201).json({
      message: 'Listing submitted for admin approval.',
      listing,
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ detail: error.errors.map(validationError => validationError.message) });
    }
    console.error('Create listing error:', error);
    return res.status(500).json({ detail: ['Unable to create listing.'] });
  }
};

exports.updateListingStatus = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ detail: ['Listing ID must be a positive integer.'] });
    }

    const status = req.body?.status;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ detail: ['Status must be approved or rejected.'] });
    }

    const listing = await Listing.findByPk(req.params.id);
    if (!listing) {
      return res.status(404).json({ detail: ['Listing not found.'] });
    }

    await listing.update({ status });
    return res.status(200).json({ listing });
  } catch (error) {
    console.error('Update listing status error:', error);
    return res.status(500).json({ detail: ['Unable to update listing status.'] });
  }
};
