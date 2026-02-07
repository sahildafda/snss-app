// admin/components/ViewSessionModal.jsx
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Text,
    Stack,
    Badge
} from "@chakra-ui/react";

const ViewSessionModal = ({ isOpen, onClose, session }) => {
    if (!session) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="md">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Session Request</ModalHeader>

                <ModalBody>
                    <Stack spacing={3}>
                        <Text><b>Client:</b> {session.name}</Text>
                        <Text><b>Date:</b> {session.date}</Text>
                        <Text><b>Time:</b> {session.time}</Text>
                        <Text><b>Email:</b> {session.email}</Text>
                        <Text><b>Concern:</b> {session.reason}</Text>

                        <Badge colorScheme="yellow" w="fit-content">
                            {session.status}
                        </Badge>
                    </Stack>
                </ModalBody>

                <ModalFooter>
                    <Button
                        variant="primary"
                        mr={3}
                        onClick={onClose}
                    >
                        Approve
                    </Button>
                    <Button
                        variant="outline"
                        colorScheme="red"
                        onClick={onClose}
                    >
                        Reject
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default ViewSessionModal;
