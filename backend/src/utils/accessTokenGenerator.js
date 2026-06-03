import jwt from "jsonwebtoken";

const accessTokenGenerator = (user) => {
  const accessToken = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: "1d",
    }
  );

  return accessToken;
};

export default accessTokenGenerator;
