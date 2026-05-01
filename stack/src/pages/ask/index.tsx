import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Mainlayout from "@/layout/Mainlayout";
import { useAuth } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

const index = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: "",
    body: "",
    tags: [] as string[],
  });
  const [newTag, setNewTag] = useState("");
  const [tagSuggestions, setTagSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    if (id === "tags") {
      const tagarray = value
        .split(/[s,]+/)
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);
      setFormData((prev) => ({ ...prev, tags: tagarray }));
    } else {
      setFormData((prev) => ({ ...prev, [id]: value }));
    }
  };

  // Fetch tag suggestions from StackOverflow API
  const fetchTagSuggestions = async (query: string) => {
    if (query.length < 1) {
      setTagSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.get(`/stackoverflow/autocomplete-tags?q=${query}`, {
        timeout: 5000
      });
      setTagSuggestions(response.data.data || []);
      setShowSuggestions(true);
    } catch (error: any) {
      console.error('Error fetching tag suggestions:', error);
      // Silently fail for tag suggestions to not disrupt UX
      setTagSuggestions([]);
      if (error?.code === 'ECONNREFUSED') {
        console.warn('Backend not available for tag autocomplete. Ensure backend is running on port 5000');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle tag input change with autocomplete
  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewTag(value);
    
    if (value.trim().length > 0) {
      fetchTagSuggestions(value);
    } else {
      setShowSuggestions(false);
      setTagSuggestions([]);
    }
  };

  // Handle selecting a suggestion
  const handleSelectSuggestion = (tag: string) => {
    if (formData.tags.length >= 5) {
      toast.error("Maximum 5 tags allowed");
      return;
    }
    if (!formData.tags.includes(tag)) {
      setFormData({ ...formData, tags: [...formData.tags, tag] });
      setNewTag("");
      setShowSuggestions(false);
      setTagSuggestions([]);
    } else {
      toast.info("This tag is already added");
    }
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to ask question");
      router.push("/auth");
      return;
    }
    
    // Validate title length (min 15 chars)
    if (formData.title.length < 15) {
      toast.error("Title must be at least 15 characters");
      return;
    }
    
    // Validate body length (min 20 chars)
    if (formData.body.length < 20) {
      toast.error("Question body must be at least 20 characters");
      return;
    }
    
    // Validate tags (min 1, max 5)
    if (formData.tags.length === 0) {
      toast.error("At least one tag is required");
      return;
    }
    if (formData.tags.length > 5) {
      toast.error("Maximum 5 tags allowed");
      return;
    }
    
    try {
      const res = await axiosInstance.post("/question/ask", {
        postquestiondata: {
          questiontitle: formData.title,
          questionbody: formData.body,
          questiontags: formData.tags,
          userposted: user.name,
          userid: user?._id,
        },
      });
      if (res.data.data) {
        toast.success("Question posted successfully");
        router.push("/");
      }
    } catch (error: any) {
      console.log(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };
  const handleAddTag = (e: any) => {
    e.preventDefault();
    const trimmedTag = newTag.trim();
    if (formData.tags.length >= 5) {
      toast.error("Maximum 5 tags allowed");
      return;
    }
    if (trimmedTag && !formData.tags.includes(trimmedTag)) {
      setFormData({ ...formData, tags: [...formData.tags, trimmedTag] });
      setNewTag("");
    }
  };
  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag: any) => tag !== tagToRemove),
    });
  };
  return (
    <Mainlayout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-xl lg:text-2xl font-semibold mb-6">
          Ask a public question
        </h1>

        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg lg:text-xl">
                Writing a good question
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="title" className="text-base font-semibold">
                  Title
                </Label>
                <p className="text-sm text-gray-600 mb-2">
                  Be specific and imagine you're asking a question to another
                  person.
                </p>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. How to center a div in CSS?"
                  className={`w-full ${formData.title.length > 0 && formData.title.length < 15 ? 'border-red-500' : ''}`}
                />
                <div className="flex justify-between mt-1">
                  <span className={`text-xs ${formData.title.length < 15 ? 'text-red-500' : 'text-green-600'}`}>
                    {formData.title.length < 15 ? `${15 - formData.title.length} more characters needed` : '✓ Title length OK'}
                  </span>
                  <span className="text-xs text-gray-500">{formData.title.length}/15 min</span>
                </div>
              </div>

              <div>
                <Label htmlFor="body" className="text-base font-semibold">
                  What are the details of your problem?
                </Label>
                <p className="text-sm text-gray-600 mb-2">
                  Introduce the problem and expand on what you put in the title.
                  Minimum 20 characters.
                </p>
                <Textarea
                  id="body"
                  value={formData.body}
                  onChange={handleChange}
                  placeholder="Describe your problem in detail..."
                  className={`min-h-32 lg:min-h-48 w-full ${formData.body.length > 0 && formData.body.length < 20 ? 'border-red-500' : ''}`}
                />
                <div className="flex justify-between mt-1">
                  <span className={`text-xs ${formData.body.length < 20 ? 'text-red-500' : 'text-green-600'}`}>
                    {formData.body.length < 20 ? `${20 - formData.body.length} more characters needed` : '✓ Body length OK'}
                  </span>
                  <span className="text-xs text-gray-500">{formData.body.length}/20 min</span>
                </div>
              </div>
              <div>
                <Label htmlFor="tags" className="text-base font-semibold">
                  Tags
                </Label>
                <p className="text-sm text-gray-600 mb-2">
                  Add up to 5 tags to describe what your question is about. (At least 1 required)
                </p>
                <div className="relative">
                  <div className="flex gap-2">
                    <Input
                      value={newTag}
                      onChange={handleTagInputChange}
                      placeholder="e.g. javascript react nextjs - suggestions will appear below"
                      className="w-full"
                      disabled={formData.tags.length >= 5}
                    />
                    <Button
                      onClick={handleAddTag}
                      variant="outline"
                      size="sm"
                      type="button"
                      className="bg-orange-600 text-white hover:bg-orange-700"
                      disabled={formData.tags.length >= 5}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Tag Suggestions Dropdown */}
                  {showSuggestions && tagSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow-lg max-h-48 overflow-y-auto">
                      {tagSuggestions.map((tag) => (
                        <button
                          key={tag.name}
                          onClick={() => handleSelectSuggestion(tag.name)}
                          className="w-full text-left px-4 py-2 hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors flex justify-between items-center"
                          type="button"
                        >
                          <span className="font-medium text-gray-900 dark:text-white">{tag.name}</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{tag.count} questions</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {loading && newTag.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded px-4 py-2">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Loading suggestions...</p>
                    </div>
                  )}
                </div>

                <div className="flex justify-between mt-1">
                  <span className={`text-xs ${formData.tags.length === 0 ? 'text-red-500' : 'text-green-600'}`}>
                    {formData.tags.length === 0 ? 'At least 1 tag required' : `✓ ${formData.tags.length} tag(s) added`}
                  </span>
                  <span className="text-xs text-gray-500">{formData.tags.length}/5 tags</span>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.tags.map((tag: any) => {
                    return (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100 flex items-center gap-1"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 hover:text-red-600"
                          title={`Remove ${tag} tag`}
                          aria-label={`Remove ${tag} tag`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700">
                  Review your question
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </Mainlayout>
  );
};

export default index;
