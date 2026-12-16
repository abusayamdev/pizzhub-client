"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Loader2, MessageSquareText, Upload, X } from "lucide-react";
import { submitMenuItemReview } from "@/lib/api/menu";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { formatDate } from "@/lib/formatters";
import type { MenuReview } from "@/lib/types/menu";
import { StarRating, StarRatingInput } from "@/components/shared/star-rating";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type NewImage = { file: File; preview: string };

type ReviewsSectionProps = {
  itemId: string;
  reviews: MenuReview[];
  ratingAvg: number;
  ratingCount: number;
  role?: string;
  currentUserId?: string;
  canReview: boolean;
};

const MAX_PHOTOS = 3;

export function ReviewsSection({
  itemId,
  reviews,
  ratingAvg,
  ratingCount,
  role,
  currentUserId,
  canReview,
}: ReviewsSectionProps) {
  const router = useRouter();
  const myReview = reviews.find(
    (review) => review.customerId === currentUserId
  );

  const [rating, setRating] = useState(myReview?.rating ?? 0);
  const [comment, setComment] = useState(myReview?.comment ?? "");
  const [existingPhotos, setExistingPhotos] = useState<string[]>(
    myReview?.photos ?? []
  );
  const [newImages, setNewImages] = useState<NewImage[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const total = ratingCount || reviews.length;
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((review) => review.rating === star).length;
    return { star, count, percent: total > 0 ? (count / total) * 100 : 0 };
  });

  function handleFiles(files: FileList | null) {
    if (!files) return;
    const remaining = MAX_PHOTOS - existingPhotos.length - newImages.length;
    if (remaining <= 0) {
      toast.error(`You can attach up to ${MAX_PHOTOS} photos.`);
      return;
    }
    const picked = [...files]
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({ file, preview: URL.createObjectURL(file) }));
    if (picked.length > remaining) {
      toast.error(`Only ${MAX_PHOTOS} photos can be attached.`);
    }
    setNewImages((prev) => [...prev, ...picked.slice(0, remaining)]);
  }

  function removeNewImage(index: number) {
    setNewImages((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (rating < 1) {
      setError("Please choose a star rating first.");
      return;
    }

    setBusy(true);
    try {
      const uploadedUrls: string[] = [];
      for (const image of newImages) {
        const url = await uploadImageToImgBB(image.file);
        if (url) uploadedUrls.push(url);
      }
      if (newImages.length > 0 && uploadedUrls.length !== newImages.length) {
        toast.error("Some photos could not be uploaded. Please try again.");
        return;
      }

      const photos = [...existingPhotos, ...uploadedUrls];
      const result = await submitMenuItemReview(itemId, {
        rating,
        comment: comment.trim(),
        photos,
      });

      if (result?.success) {
        toast.success(
          result.updated
            ? "Your review was updated."
            : "Thank you for sharing your review!"
        );
        newImages.forEach((image) => URL.revokeObjectURL(image.preview));
        setNewImages([]);
        setExistingPhotos(result.review?.photos ?? photos);
        setComment(result.review?.comment ?? comment.trim());
        router.refresh();
      } else {
        const message =
          result?.message || "Could not save your review. Please try again.";
        setError(message);
        toast.error(message);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="reviews" className="scroll-mt-24">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-primary">
          Reviews
        </p>
        <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          Ratings &amp; Reviews
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Honest feedback from customers who ordered this item.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardContent className="p-6">
            <div className="flex items-end gap-3">
              <span className="font-heading text-5xl font-bold leading-none">
                {total > 0 ? ratingAvg.toFixed(1) : "—"}
              </span>
              <div className="pb-0.5">
                <StarRating rating={ratingAvg} size="md" />
                <p className="mt-1 text-xs text-muted-foreground">
                  {total} review{total === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {distribution.map(({ star, count, percent }) => (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="w-9 shrink-0 text-muted-foreground">
                    {star} star
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="w-6 shrink-0 text-right text-muted-foreground">
                    {count}
                  </span>
                </div>
              ))}
            </div>

            {total === 0 && (
              <p className="mt-5 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
                No ratings yet. Be the first to share your experience after
                your order is accepted.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-5">
          {canReview ? (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">
                  {myReview ? "Update your review" : "Share your experience"}
                </CardTitle>
                <CardDescription>
                  Rate the food and add an optional photo of what arrived.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Your rating</Label>
                    <StarRatingInput
                      value={rating}
                      onChange={setRating}
                      disabled={busy}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="review-comment">
                      Your review{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      id="review-comment"
                      rows={3}
                      maxLength={500}
                      className="rounded-xl"
                      placeholder="What did you like about this pizza?"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <p className="text-right text-xs text-muted-foreground">
                      {comment.length}/500
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="review-photos">
                      Food photos{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional, up to {MAX_PHOTOS})
                      </span>
                    </Label>
                    <label
                      htmlFor="review-photos"
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-input bg-muted/40 px-4 py-3 transition-colors hover:border-primary/50"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Upload className="size-4.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          Add photos from your phone or computer
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          JPG, PNG or WebP
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full border border-input bg-background px-3.5 py-1.5 text-xs font-medium">
                        Choose Files
                      </span>
                    </label>
                    <Input
                      id="review-photos"
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      disabled={
                        busy ||
                        existingPhotos.length + newImages.length >= MAX_PHOTOS
                      }
                      onChange={(e) => {
                        handleFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />

                    {(existingPhotos.length > 0 || newImages.length > 0) && (
                      <div className="flex flex-wrap gap-3 pt-1">
                        {existingPhotos.map((url) => (
                          <div key={url} className="relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt="Review photo"
                              className="h-20 w-24 rounded-lg object-cover ring-1 ring-border"
                            />
                            <button
                              type="button"
                              aria-label="Remove photo"
                              disabled={busy}
                              onClick={() =>
                                setExistingPhotos((prev) =>
                                  prev.filter((photo) => photo !== url)
                                )
                              }
                              className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive text-white shadow disabled:opacity-60"
                            >
                              <X className="size-3.5" />
                            </button>
                          </div>
                        ))}
                        {newImages.map((image, index) => (
                          <div key={image.preview} className="relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={image.preview}
                              alt="New review photo"
                              className="h-20 w-24 rounded-lg object-cover ring-1 ring-primary/40"
                            />
                            <button
                              type="button"
                              aria-label="Remove photo"
                              disabled={busy}
                              onClick={() => removeNewImage(index)}
                              className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive text-white shadow disabled:opacity-60"
                            >
                              <X className="size-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {error && (
                    <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                      {error}
                    </p>
                  )}

                  <Button
                    type="submit"
                    disabled={busy}
                    className="h-11 w-full rounded-xl text-base sm:w-auto sm:px-7"
                  >
                    {busy && <Loader2 className="size-4 animate-spin" />}
                    {busy
                      ? "Saving review…"
                      : myReview
                        ? "Update Review"
                        : "Submit Review"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border bg-secondary/40 p-4 text-sm leading-relaxed text-muted-foreground">
              <MessageSquareText className="mt-0.5 size-4.5 shrink-0 text-primary" />
              {role === "customer"
                ? "Once your order for this item is accepted, you can leave a rating and share a photo."
                : "Only customers who ordered this item can leave ratings and reviews."}
            </div>
          )}

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed py-12 text-center">
              <Camera className="mx-auto size-8 text-muted-foreground" />
              <p className="mt-3 font-heading text-lg font-semibold">
                No reviews yet
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                Reviews from customers will appear here with their rating and
                food photos.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <article
                  key={review._id}
                  className="rounded-2xl border bg-card p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar
                        image={review.image}
                        name={review.name}
                        className="size-10"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold">
                            {review.name || "Customer"}
                          </p>
                          <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-700 dark:bg-green-950 dark:text-green-400">
                            Verified order
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatDate(review.updatedAt ?? review.createdAt)}
                        </p>
                      </div>
                    </div>
                    <StarRating rating={review.rating} size="sm" />
                  </div>

                  {review.comment && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  )}

                  {review.photos && review.photos.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {review.photos.map((photo) => (
                        <a
                          key={photo}
                          href={photo}
                          target="_blank"
                          rel="noreferrer"
                          title="Open photo"
                          className="relative h-20 w-20 overflow-hidden rounded-xl ring-1 ring-border transition hover:opacity-90"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo}
                            alt={`Photo from ${review.name || "customer"}`}
                            className="h-full w-full object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
