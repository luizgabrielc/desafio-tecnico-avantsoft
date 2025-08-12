import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Heading,
  Table,
  Dialog,
  useDisclosure,
  Input,
  Stack,
  Text,
  createToaster,
  Badge,
} from "@chakra-ui/react";
import {
  fetchRawApi,
  normalizeClients,
  addClientToState,
  firstMissingAlphabetLetter,
} from "../data/api";
import type { Client } from "../data/api";

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const { open, onOpen, onClose } = useDisclosure();
  const {
    open: detailsOpen,
    onOpen: onOpenDetails,
    onClose: onCloseDetails,
  } = useDisclosure();
  const toaster = createToaster({ placement: "top-end" });

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const currency = useMemo(
    () =>
      new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }),
    []
  );

  useEffect(() => {
    let mounted = true;
    fetchRawApi()
      .then((raw) => normalizeClients(raw))
      .then((list) => {
        if (mounted) setClients(list);
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const tableRows = useMemo(() => {
    return clients.map((c) => {
      const total = c.sales.reduce((sum, s) => sum + s.value, 0);
      const count = c.sales.length;
      return (
        <Table.Row key={c.id} _hover={{ bg: "rgba(255,255,255,0.04)" }}>
          <Table.Cell textAlign="center" fontWeight="600">{c.fullName}</Table.Cell>
          <Table.Cell textAlign="center">{c.email}</Table.Cell>
          <Table.Cell textAlign="center">{new Date(c.birthDate).toLocaleDateString()}</Table.Cell>
          <Table.Cell textAlign="center">
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: "100%" }}>
              <Badge>
                {firstMissingAlphabetLetter(c.fullName)}
              </Badge>
            </div>
          </Table.Cell>
          <Table.Cell textAlign="center">{count}</Table.Cell>
          <Table.Cell textAlign="center">{currency.format(total)}</Table.Cell>
          <Table.Cell textAlign="center">
            <Button
              size="xs"
              colorPalette="blue"
              onClick={() => {
                setSelectedClient(c);
                onOpenDetails();
              }}
            >
              Ver detalhes
            </Button>
          </Table.Cell>
        </Table.Row>
      );
    });
  }, [clients, currency, onOpenDetails]);

  function resetForm() {
    setFullName("");
    setEmail("");
    setBirthDate("");
  }

  function handleSubmitNewClient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setClients((prev) =>
      addClientToState(prev, { fullName, email, birthDate })
    );
    onClose();
    resetForm();
    toaster.create({
      title: "Cliente adicionado com sucesso",
      type: "success",
    });
  }

  return (
    <Box>
      <Heading size="lg" mb={4}>
        Clientes
      </Heading>
      <Button onClick={onOpen} colorPalette="blue" mb={4}>
        Adicionar Cliente
      </Button>

      {loading ? (
        <Text>Carregando...</Text>
      ) : (
        <Table.Root
          variant="outline"
          size="sm"
          borderRadius="md"
          overflow="hidden"
        >
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeader textAlign="center">Nome</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="center">E-mail</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="center">Nascimento</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="center">Letra ausente</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="center">Vendas</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="center">Total</Table.ColumnHeader>
              <Table.ColumnHeader textAlign="center">Ações</Table.ColumnHeader>
            </Table.Row>
          </Table.Header>
          <Table.Body>{tableRows}</Table.Body>
        </Table.Root>
      )}

      <Dialog.Root
        open={open}
        onOpenChange={(e) => (e.open ? onOpen() : onClose())}
      >
        <Dialog.Backdrop
          style={{ backdropFilter: "blur(6px)" }}
          bg="rgba(0,0,0,0.45)"
        />
        <Dialog.Positioner>
          <Dialog.Content
            bg="rgba(30,30,30,0.98)"
            borderWidth="1px"
            borderColor="rgba(255,255,255,0.12)"
            borderRadius="12px"
            maxW="480px"
          >
            <Dialog.Header position="relative" pr="44px">
              Adicionar Cliente
              <Dialog.CloseTrigger
                aria-label="Fechar"
                position="absolute"
                top="10px"
                right="10px"
                color="#ffffff"
                bg="rgba(255,255,255,0.16)"
                border="1px solid rgba(255,255,255,0.36)"
                borderRadius="8px"
                p="6px"
                _hover={{ bg: "rgba(255,255,255,0.28)" }}
                _focusVisible={{ outline: "2px solid #646cff" }}
              />
            </Dialog.Header>
            <Dialog.Body>
              <form onSubmit={handleSubmitNewClient}>
                <Stack gap={3}>
                  <Box>
                    <label
                      htmlFor="fullName"
                      style={{
                        display: "block",
                        fontSize: "0.9rem",
                        marginBottom: "6px",
                        color: "#eaeaea",
                      }}
                    >
                      Nome completo
                    </label>
                    <Input
                      id="fullName"
                      placeholder="Nome completo"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      bg="#ffffff"
                      color="#213547"
                    />
                  </Box>
                  <Box>
                    <label
                      htmlFor="email"
                      style={{
                        display: "block",
                        fontSize: "0.9rem",
                        marginBottom: "6px",
                        color: "#eaeaea",
                      }}
                    >
                      E-mail
                    </label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="E-mail"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      bg="#ffffff"
                      color="#213547"
                    />
                  </Box>
                  <Box>
                    <label
                      htmlFor="birthDate"
                      style={{
                        display: "block",
                        fontSize: "0.9rem",
                        marginBottom: "6px",
                        color: "#eaeaea",
                      }}
                    >
                      Data de nascimento
                    </label>
                    <Input
                      id="birthDate"
                      type="date"
                      placeholder="Nascimento"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      required
                      bg="#ffffff"
                      color="#213547"
                    />
                  </Box>
                  <Button type="submit" colorPalette="green">
                    Salvar
                  </Button>
                </Stack>
              </form>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>

      {/* Detalhes do cliente */}
      <Dialog.Root
        open={detailsOpen}
        onOpenChange={(e) => (e.open ? onOpenDetails() : onCloseDetails())}
      >
        <Dialog.Backdrop
          style={{ backdropFilter: "blur(6px)" }}
          bg="rgba(0,0,0,0.45)"
        />
        <Dialog.Positioner>
          <Dialog.Content
            bg="rgba(30,30,30,0.98)"
            borderWidth="1px"
            borderColor="rgba(255,255,255,0.12)"
            borderRadius="12px"
            maxW="720px"
            width="100%"
          >
            <Dialog.Header position="relative" pr="44px">
              {selectedClient
                ? `Detalhes de ${selectedClient.fullName}`
                : "Detalhes do cliente"}
              <Dialog.CloseTrigger
                aria-label="Fechar"
                position="absolute"
                top="10px"
                right="10px"
                color="#ffffff"
                bg="rgba(255,255,255,0.16)"
                border="1px solid rgba(255,255,255,0.36)"
                borderRadius="8px"
                p="6px"
                _hover={{ bg: "rgba(255,255,255,0.28)" }}
                _focusVisible={{ outline: "2px solid #646cff" }}
                onClick={() => {
                  onCloseDetails();
                  setSelectedClient(null);
                }}
              />
            </Dialog.Header>
            <Dialog.Body>
              {selectedClient ? (
                <Box>
                  <Text mb={2} opacity={0.85}>
                    {selectedClient.email} · Nasc.:{" "}
                    {new Date(selectedClient.birthDate).toLocaleDateString()}
                  </Text>
                  <Table.Root variant="outline" size="sm">
                    <Table.Header>
                      <Table.Row>
                        <Table.ColumnHeader>Data</Table.ColumnHeader>
                        <Table.ColumnHeader>Valor</Table.ColumnHeader>
                      </Table.Row>
                    </Table.Header>
                    <Table.Body>
                      {selectedClient.sales.length === 0 ? (
                        <Table.Row>
                          <Table.Cell colSpan={2}>
                            <Text>Nenhuma venda registrada</Text>
                          </Table.Cell>
                        </Table.Row>
                      ) : (
                        selectedClient.sales
                          .slice()
                          .sort((a, b) => a.date.localeCompare(b.date))
                          .map((s, idx) => (
                            <Table.Row key={`${s.date}-${idx}`}>
                              <Table.Cell>
                                {new Date(s.date).toLocaleDateString()}
                              </Table.Cell>
                              <Table.Cell>
                                {currency.format(s.value)}
                              </Table.Cell>
                            </Table.Row>
                          ))
                      )}
                    </Table.Body>
                  </Table.Root>
                  <Box mt={3}>
                    <Text fontWeight="bold">
                      Total:{" "}
                      {currency.format(
                        selectedClient.sales.reduce(
                          (sum, it) => sum + it.value,
                          0
                        )
                      )}{" "}
                      · Compras: {selectedClient.sales.length}
                    </Text>
                  </Box>
                </Box>
              ) : (
                <Text>Carregando...</Text>
              )}
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </Box>
  );
}
