const ApiError = require('./ApiError');

const text = (value, name, { required = false, max = 2000 } = {}) => {
  if (value === undefined && !required) return '';
  if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) {
    throw new ApiError(400, `${name} must be ${required ? 'non-empty ' : ''}text of at most ${max} characters.`);
  }
  return value.trim();
};

const objectId = (value, name = 'id') => {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) throw new ApiError(400, `Invalid ${name}.`);
  return value;
};

const integer = (value, name, min, max) => {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < min || value > max) {
    throw new ApiError(400, `${name} must be an integer between ${min} and ${max}.`);
  }
  return value;
};

const money = (value, name) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100000000 || Math.abs(value * 100 - Math.round(value * 100)) > 0.000001) {
    throw new ApiError(400, `${name} must be a non-negative amount with at most two decimal places (maximum 100000000).`);
  }
  return Math.round(value * 100) / 100;
};

const pagination = (query = {}) => {
  const parse = (value, fallback, name, max) => {
    if (value === undefined) return fallback;
    if ((typeof value !== 'string' && typeof value !== 'number') || !/^\d+$/.test(String(value))) throw new ApiError(400, `Invalid ${name}.`);
    return integer(Number(value), name, 1, max);
  };
  const page = parse(query.page, 1, 'page', 100000);
  const limit = parse(query.limit, 25, 'limit', 100);
  return { page, limit, skip: (page - 1) * limit };
};

module.exports = { text, objectId, integer, money, pagination };
