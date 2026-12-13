// Uploads one image to ImgBB and returns the hosted URL.
// Returns null if no API key is configured.
export async function uploadImageToImgBB(file: File): Promise<string | null> {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY
    if (!apiKey) return null

    const formData = new FormData()
    formData.append("image", file)

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
    })
    if (!res.ok) {
        throw new Error("Image upload failed. Please try again.")
    }

    const data = await res.json()
    return data?.data?.url ?? null
}
