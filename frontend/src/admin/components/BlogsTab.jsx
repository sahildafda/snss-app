import {
    Box,
    Flex,
    Heading,
    Text,
    VStack,
    HStack,
    Button,
    Badge,
    Input,
    Textarea,
    Select,
    Switch,
    FormControl,
    FormLabel,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    CloseButton,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Icon,
    SimpleGrid,
    useBreakpointValue,
    useDisclosure,
    useToast,
} from "@chakra-ui/react";
import { useState, useEffect, useCallback } from "react";
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaEye,
    FaExternalLinkAlt,
    FaImage,
} from "react-icons/fa";
import api from "../../services/api";
import SharePhotoModal from "../../components/SharePhotoModal";
import ShareBlogMenu from "../../components/ShareBlogMenu";
import { useLanguage } from "../../context/LanguageContext";

const INITIAL_FORM = {
    title: "",
    category: "Relationship",
    authorName: "Adv. Pareshkumar Vatvecha",
    excerpt: "",
    coverImage: "",
    content: "",
    isPublished: true,
};

const COVER_PRESETS = [
    {
        label: "Couple Harmony",
        url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=80",
    },
    {
        label: "Calm Conversation",
        url: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
    },
    {
        label: "Mindfulness & Peace",
        url: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=80",
    },
];

const BlogsTab = () => {
    const toast = useToast();
    const { t } = useLanguage();
    const isMobile = useBreakpointValue({ base: true, lg: false });
    const { isOpen, onOpen, onClose } = useDisclosure();
    const {
        isOpen: isPhotoOpen,
        onOpen: openPhotoModal,
        onClose: closePhotoModal,
    } = useDisclosure();

    const [blogs, setBlogs] = useState([]);
    const [photoBlog, setPhotoBlog] = useState(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(INITIAL_FORM);

    const fetchBlogs = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            const res = await api.get("/blogs/admin/all", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setBlogs(res.data.blogs || []);
        } catch {
            toast({ title: "Failed to load blogs", status: "error" });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchBlogs();
    }, [fetchBlogs]);

    const openCreateModal = () => {
        setEditingId(null);
        setForm(INITIAL_FORM);
        onOpen();
    };

    const openEditModal = (blog) => {
        setEditingId(blog._id);
        setForm({
            title: blog.title || "",
            category: blog.category || "Relationship",
            authorName: blog.authorName || "Adv. Pareshkumar Vatvecha",
            excerpt: blog.excerpt || "",
            coverImage: blog.coverImage || "",
            content: blog.content || "",
            isPublished: blog.isPublished !== false,
        });
        onOpen();
    };

    const handleSave = async () => {
        if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
            return toast({
                title: "Title, short summary, and content are required",
                status: "warning",
            });
        }

        try {
            setSaving(true);
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };

            if (editingId) {
                const res = await api.put(`/blogs/${editingId}`, form, { headers });
                setBlogs((prev) =>
                    prev.map((b) => (b._id === editingId ? res.data.blog : b))
                );
                toast({ title: "Blog updated!", status: "success" });
            } else {
                const res = await api.post("/blogs", form, { headers });
                setBlogs((prev) => [res.data.blog, ...prev]);
                toast({ title: "Blog created!", status: "success" });
            }
            onClose();
        } catch (err) {
            toast({
                title: err.response?.data?.message || "Failed to save blog",
                status: "error",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this blog article?")) return;
        try {
            const token = localStorage.getItem("token");
            await api.delete(`/blogs/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setBlogs((prev) => prev.filter((b) => b._id !== id));
            toast({ title: "Blog deleted", status: "info" });
        } catch {
            toast({ title: "Failed to delete blog", status: "error" });
        }
    };

    return (
        <VStack spacing={5} align="stretch">
            <Flex
                justify="space-between"
                align={{ base: "start", sm: "center" }}
                direction={{ base: "column", sm: "row" }}
                gap={3}
            >
                <Box>
                    <Heading size="md">{t("manageBlogs")} ({blogs.length})</Heading>
                    <Text fontSize="xs" color="gray.500">
                        Write relationship guidance articles visible to all visitors without login.
                    </Text>
                </Box>
                <Button
                    size="sm"
                    variant="primary"
                    rounded="full"
                    leftIcon={<Icon as={FaPlus} />}
                    onClick={openCreateModal}
                >
                    {t("writeNewBlog")}
                </Button>
            </Flex>

            {loading ? (
                <Box bg="white" p={10} rounded="2xl" textAlign="center" shadow="sm">
                    <Text color="gray.500">Loading blogs...</Text>
                </Box>
            ) : blogs.length === 0 ? (
                <Box bg="white" p={10} rounded="2xl" textAlign="center" shadow="sm" border="1px solid" borderColor="gray.100">
                    <Text color="gray.600" fontWeight="600" mb={2}>
                        No blog articles published yet.
                    </Text>
                    <Text fontSize="xs" color="gray.400" mb={4}>
                        Publish your first article so visitors can read and share it on WhatsApp & social media.
                    </Text>
                    <Button variant="primary" rounded="full" size="sm" onClick={openCreateModal}>
                        {t("writeNewBlog")}
                    </Button>
                </Box>
            ) : isMobile ? (
                <VStack spacing={4} align="stretch">
                    {blogs.map((b) => (
                        <Box key={b._id} bg="white" p={4} rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100">
                            <Flex justify="space-between" align="start" mb={2}>
                                <Badge colorScheme="teal" rounded="full">{b.category}</Badge>
                                <Badge colorScheme={b.isPublished ? "green" : "gray"} rounded="full">
                                    {b.isPublished ? "Published" : "Draft"}
                                </Badge>
                            </Flex>
                            <Text fontWeight="700" fontSize="md" mb={1}>{b.title}</Text>
                            <Text fontSize="xs" color="gray.500" noOfLines={2} mb={2}>{b.excerpt}</Text>
                            <HStack fontSize="xs" color="gray.400" mb={3} spacing={3}>
                                <Text>{b.views || 0} views</Text>
                                <Text>•</Text>
                                <Text>{new Date(b.createdAt).toLocaleDateString("en-IN")}</Text>
                            </HStack>
                            <Flex wrap="wrap" gap={2}>
                                <Button size="xs" rounded="full" leftIcon={<Icon as={FaEdit} />} onClick={() => openEditModal(b)}>
                                    Edit
                                </Button>
                                <ShareBlogMenu blog={b} size="xs" />
                                <Button
                                    size="xs"
                                    colorScheme="purple"
                                    rounded="full"
                                    leftIcon={<Icon as={FaImage} />}
                                    onClick={() => {
                                        setPhotoBlog(b);
                                        openPhotoModal();
                                    }}
                                >
                                    Photo
                                </Button>
                                <Button size="xs" colorScheme="red" variant="outline" rounded="full" onClick={() => handleDelete(b._id)}>
                                    Delete
                                </Button>
                            </Flex>
                        </Box>
                    ))}
                </VStack>
            ) : (
                <Box bg="white" rounded="2xl" shadow="sm" border="1px solid" borderColor="gray.100" overflowX="auto">
                    <Table variant="simple">
                        <Thead bg="gray.50">
                            <Tr>
                                <Th>Article</Th>
                                <Th>Category</Th>
                                <Th>Views</Th>
                                <Th>Status</Th>
                                <Th>Actions</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {blogs.map((b) => (
                                <Tr key={b._id} _hover={{ bg: "gray.50" }}>
                                    <Td maxW="340px">
                                        <Text fontWeight="700" fontSize="sm" noOfLines={1}>{b.title}</Text>
                                        <Text fontSize="xs" color="gray.500" noOfLines={1}>{b.excerpt}</Text>
                                        <Text fontSize="10px" color="gray.400">
                                            By {b.authorName} • {new Date(b.createdAt).toLocaleDateString("en-IN")}
                                        </Text>
                                    </Td>
                                    <Td>
                                        <Badge colorScheme="teal" rounded="full">{b.category}</Badge>
                                    </Td>
                                    <Td>
                                        <HStack spacing={1} fontSize="xs" color="gray.600">
                                            <Icon as={FaEye} />
                                            <Text fontWeight="600">{b.views || 0}</Text>
                                        </HStack>
                                    </Td>
                                    <Td>
                                        <Badge colorScheme={b.isPublished ? "green" : "gray"} rounded="full">
                                            {b.isPublished ? "Published" : "Draft"}
                                        </Badge>
                                    </Td>
                                    <Td>
                                        <HStack spacing={1.5}>
                                            <Button
                                                as="a"
                                                href={`/blogs/${b.slug}`}
                                                target="_blank"
                                                size="xs"
                                                variant="ghost"
                                                rounded="full"
                                                leftIcon={<Icon as={FaExternalLinkAlt} />}
                                            >
                                                Open
                                            </Button>
                                            <Button
                                                size="xs"
                                                rounded="full"
                                                leftIcon={<Icon as={FaEdit} />}
                                                onClick={() => openEditModal(b)}
                                            >
                                                Edit
                                            </Button>
                                            <ShareBlogMenu blog={b} size="xs" />
                                            <Button
                                                size="xs"
                                                colorScheme="purple"
                                                rounded="full"
                                                leftIcon={<Icon as={FaImage} />}
                                                onClick={() => {
                                                    setPhotoBlog(b);
                                                    openPhotoModal();
                                                }}
                                            >
                                                Photo
                                            </Button>
                                            <Button
                                                size="xs"
                                                colorScheme="red"
                                                variant="outline"
                                                rounded="full"
                                                leftIcon={<Icon as={FaTrash} />}
                                                onClick={() => handleDelete(b._id)}
                                            >
                                                Delete
                                            </Button>
                                        </HStack>
                                    </Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </Box>
            )}

            {/* WRITE / EDIT BLOG MODAL */}
            <Modal isOpen={isOpen} onClose={onClose} size={{ base: "full", md: "2xl" }} scrollBehavior="inside">
                <ModalOverlay backdropFilter="blur(4px)" />
                <ModalContent rounded={{ base: "none", md: "2xl" }}>
                    <ModalHeader>{editingId ? "Edit Blog Article" : t("writeNewBlog")}</ModalHeader>
                    <CloseButton position="absolute" right={4} top={4} onClick={onClose} />

                    <ModalBody pb={6}>
                        <VStack spacing={4} align="stretch">
                            <FormControl isRequired>
                                <FormLabel fontSize="sm" fontWeight="600">Article Title</FormLabel>
                                <Input
                                    placeholder="e.g. 5 Healthy Ways to Resolve Relationship Conflicts"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                />
                            </FormControl>

                            <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
                                <FormControl>
                                    <FormLabel fontSize="sm" fontWeight="600">Category</FormLabel>
                                    <Select
                                        value={form.category}
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    >
                                        <option value="Relationship">Relationship</option>
                                        <option value="Marriage">Marriage</option>
                                        <option value="Family">Family</option>
                                        <option value="Stress & Healing">Stress & Healing</option>
                                        <option value="Guidance">Guidance</option>
                                    </Select>
                                </FormControl>

                                <FormControl>
                                    <FormLabel fontSize="sm" fontWeight="600">Author Name</FormLabel>
                                    <Input
                                        value={form.authorName}
                                        onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                                    />
                                </FormControl>
                            </SimpleGrid>

                            <FormControl isRequired>
                                <FormLabel fontSize="sm" fontWeight="600">Short Summary (Excerpt)</FormLabel>
                                <Textarea
                                    rows={2}
                                    rounded="xl"
                                    placeholder="A brief 1-2 line preview shown on cards & WhatsApp share..."
                                    value={form.excerpt}
                                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                                />
                            </FormControl>

                            <FormControl>
                                <FormLabel fontSize="sm" fontWeight="600">Cover Image URL (Optional)</FormLabel>
                                <Input
                                    placeholder="https://..."
                                    value={form.coverImage}
                                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                                />
                                <HStack wrap="wrap" gap={2} mt={2}>
                                    {COVER_PRESETS.map((p) => (
                                        <Button
                                            key={p.label}
                                            size="xs"
                                            variant="outline"
                                            rounded="full"
                                            onClick={() => setForm({ ...form, coverImage: p.url })}
                                        >
                                            Use "{p.label}"
                                        </Button>
                                    ))}
                                </HStack>
                            </FormControl>

                            <FormControl isRequired>
                                <FormLabel fontSize="sm" fontWeight="600">Full Article Content</FormLabel>
                                <Textarea
                                    rows={8}
                                    rounded="xl"
                                    placeholder="Write your full article here (English, Hindi, or Gujarati)..."
                                    value={form.content}
                                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                                />
                            </FormControl>

                            <FormControl display="flex" alignItems="center" justifyContent="space-between" bg="teal.50" p={3} rounded="xl">
                                <Box>
                                    <FormLabel mb={0} fontSize="sm" fontWeight="600">
                                        Publish Publicly
                                    </FormLabel>
                                    <Text fontSize="xs" color="gray.600">
                                        Published articles are immediately visible to everyone without login.
                                    </Text>
                                </Box>
                                <Switch
                                    colorScheme="teal"
                                    isChecked={form.isPublished}
                                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                                />
                            </FormControl>
                        </VStack>
                    </ModalBody>

                    <ModalFooter>
                        <Button mr={3} rounded="full" onClick={onClose}>
                            {t("cancel")}
                        </Button>
                        <Button
                            variant="primary"
                            rounded="full"
                            px={7}
                            isLoading={saving}
                            onClick={handleSave}
                        >
                            {editingId ? "Save Changes" : "Publish Blog"}
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <SharePhotoModal isOpen={isPhotoOpen} onClose={closePhotoModal} blog={photoBlog} />
        </VStack>
    );
};

export default BlogsTab;
