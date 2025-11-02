import User from './User';
import Offer from './Offer';
import Click from './Click';
import Conversion from './Conversion';
import LoginHistory from './LoginHistory';
import PublisherOffer from './PublisherOffer';
import OfferCreative from './OfferCreative';
import PaymentSettings from './PaymentSettings';
import Payment from './Payment';
import ApiKey from './ApiKey';
import PostbackSettings from './PostbackSettings';
import PostbackLog from './PostbackLog';

// Define associations
User.hasMany(Offer, {
  foreignKey: 'advertiser_id',
  as: 'offers'
});

Offer.belongsTo(User, {
  foreignKey: 'advertiser_id',
  as: 'advertiser'
});

User.hasMany(Click, {
  foreignKey: 'publisher_id',
  as: 'clicks'
});

Click.belongsTo(User, {
  foreignKey: 'publisher_id',
  as: 'publisher'
});

Offer.hasMany(Click, {
  foreignKey: 'offer_id',
  as: 'clicks'
});

Click.belongsTo(Offer, {
  foreignKey: 'offer_id',
  as: 'offer'
});

Click.hasOne(Conversion, {
  foreignKey: 'click_id',
  as: 'conversion'
});

Conversion.belongsTo(Click, {
  foreignKey: 'click_id',
  as: 'click'
});

Offer.hasMany(Conversion, {
  foreignKey: 'offer_id',
  as: 'conversions'
});

Conversion.belongsTo(Offer, {
  foreignKey: 'offer_id',
  as: 'offer'
});

User.hasMany(Conversion, {
  foreignKey: 'publisher_id',
  as: 'publisherConversions'
});

Conversion.belongsTo(User, {
  foreignKey: 'publisher_id',
  as: 'publisher'
});

User.hasMany(Conversion, {
  foreignKey: 'advertiser_id',
  as: 'advertiserConversions'
});

Conversion.belongsTo(User, {
  foreignKey: 'advertiser_id',
  as: 'advertiser'
});

User.hasMany(LoginHistory, {
  foreignKey: 'user_id',
  as: 'loginHistory'
});

LoginHistory.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// PublisherOffer associations (many-to-many between User and Offer)
User.belongsToMany(Offer, {
  through: PublisherOffer,
  foreignKey: 'publisher_id',
  otherKey: 'offer_id',
  as: 'requestedOffers'
});

Offer.belongsToMany(User, {
  through: PublisherOffer,
  foreignKey: 'offer_id',
  otherKey: 'publisher_id',
  as: 'publishers'
});

PublisherOffer.belongsTo(User, {
  foreignKey: 'publisher_id',
  as: 'publisher'
});

PublisherOffer.belongsTo(Offer, {
  foreignKey: 'offer_id',
  as: 'offer'
});

User.hasMany(PublisherOffer, {
  foreignKey: 'publisher_id',
  as: 'publisherOffers'
});

Offer.hasMany(PublisherOffer, {
  foreignKey: 'offer_id',
  as: 'offerPublishers'
});

// OfferCreative associations
Offer.hasMany(OfferCreative, {
  foreignKey: 'offer_id',
  as: 'creatives'
});

OfferCreative.belongsTo(Offer, {
  foreignKey: 'offer_id',
  as: 'offer'
});

// PaymentSettings associations
User.hasOne(PaymentSettings, {
  foreignKey: 'user_id',
  as: 'paymentSettings'
});

PaymentSettings.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// Payment associations
User.hasMany(Payment, {
  foreignKey: 'user_id',
  as: 'payments'
});

Payment.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

User.hasMany(Payment, {
  foreignKey: 'processed_by',
  as: 'processedPayments'
});

Payment.belongsTo(User, {
  foreignKey: 'processed_by',
  as: 'processor'
});

// ApiKey associations
User.hasMany(ApiKey, {
  foreignKey: 'user_id',
  as: 'apiKeys'
});

ApiKey.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// PostbackSettings associations
User.hasOne(PostbackSettings, {
  foreignKey: 'publisher_id',
  as: 'postbackSettings'
});

PostbackSettings.belongsTo(User, {
  foreignKey: 'publisher_id',
  as: 'publisher'
});

// PostbackLog associations
User.hasMany(PostbackLog, {
  foreignKey: 'publisher_id',
  as: 'postbackLogs'
});

PostbackLog.belongsTo(User, {
  foreignKey: 'publisher_id',
  as: 'publisher'
});

Conversion.hasMany(PostbackLog, {
  foreignKey: 'conversion_id',
  as: 'postbackLogs'
});

PostbackLog.belongsTo(Conversion, {
  foreignKey: 'conversion_id',
  as: 'conversion'
});

export {
  User,
  Offer,
  Click,
  Conversion,
  LoginHistory,
  PublisherOffer,
  OfferCreative,
  PaymentSettings,
  Payment,
  ApiKey,
  PostbackSettings,
  PostbackLog
};

export default {
  User,
  Offer,
  Click,
  Conversion,
  LoginHistory,
  PublisherOffer,
  OfferCreative,
  PaymentSettings,
  Payment,
  ApiKey,
  PostbackSettings,
  PostbackLog
};
