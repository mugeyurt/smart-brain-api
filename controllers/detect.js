const handleDetect = async (req, res) => {
  try {
    const { imageUrl } = req.body;

    const imageResponse = await fetch(imageUrl);

    if (!imageResponse.ok) {
      return res.status(400).json("Could not fetch image");
    }

    const imageBlob = await imageResponse.arrayBuffer();

    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/facebook/detr-resnet-50",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_TOKEN}`,
          "Content-Type":
            imageResponse.headers.get("content-type") ||
            "application/octet-stream",
        },
        body: Buffer.from(imageBlob),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error("Hugging Face error:", error.message);
    res.status(500).json({
      error: error.message,
    });
  }
};
module.exports = {
  handleDetect,
};
