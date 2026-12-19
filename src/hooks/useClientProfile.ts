"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "avatars";
const MAX_SIZE = 2 * 1024 * 1024;

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type Profile = {
  id: string;
  name: string;
  email: string;
  avatarPath: string | null;
};

type FeedbackType = "success" | "error" | "info" | "";

export function useClientProfile() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [draftName, setDraftName] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [removeRequested, setRemoveRequested] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<FeedbackType>("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const { data, error } = await supabase.auth.getUser();

        if (!active) return;

        if (error || !data.user) {
          router.replace("/login");
          return;
        }

        const user = data.user;
        const fullName = user.user_metadata?.full_name;
        const storedPath = user.user_metadata?.avatar_path;

        const name =
          typeof fullName === "string" && fullName.trim()
            ? fullName.trim()
            : user.email?.split("@")[0] || "Cliente";

        setProfile({
          id: user.id,
          name,
          email: user.email || "",
          avatarPath:
            typeof storedPath === "string" &&
            storedPath.startsWith(`${user.id}/`)
              ? storedPath
              : null,
        });

        setDraftName(name);
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);

        if (active) {
          setMessage("Não foi possível carregar seu perfil.");
          setMessageType("error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  useEffect(() => {
    const previewRef = previewUrlRef;

    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
    };
  }, []);

  function clearPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreviewUrl(null);
  }

  const avatarUrl = profile?.avatarPath
    ? supabase.storage.from(BUCKET).getPublicUrl(profile.avatarPath).data
        .publicUrl
    : null;

  const photoUrl = removeRequested
    ? null
    : selectedFile
      ? previewUrl
      : avatarUrl;

  const hasChanges = Boolean(
    profile &&
    (draftName.trim() !== profile.name ||
      selectedFile ||
      (removeRequested && profile.avatarPath)),
  );

  function selectAvatar(file: File) {
    if (busy) return;

    if (!extensions[file.type]) {
      setMessage("Escolha uma imagem JPG, PNG ou WebP.");
      setMessageType("error");
      return;
    }

    if (file.size > MAX_SIZE) {
      setMessage("A imagem deve ter no máximo 2 MB.");
      setMessageType("error");
      return;
    }

    clearPreview();

    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setPreviewUrl(url);

    setSelectedFile(file);
    setRemoveRequested(false);

    setMessage("Foto selecionada. Clique em salvar alterações para confirmar.");
    setMessageType("info");
  }

  function removeAvatar() {
    if (busy || !profile) return;

    setSelectedFile(null);
    clearPreview();

    if (profile.avatarPath) {
      setRemoveRequested(true);
      setMessage("Clique em salvar alterações para remover a foto.");
      setMessageType("info");
    } else {
      setRemoveRequested(false);
      setMessage("Seleção da foto cancelada.");
      setMessageType("info");
    }
  }

  async function saveChanges() {
    if (!profile || busy || !hasChanges) return;

    const name = draftName.trim();

    if (name.length < 3) {
      setMessage("O nome deve possuir pelo menos 3 caracteres.");
      setMessageType("error");
      return;
    }

    if (name.length > 100) {
      setMessage("O nome deve possuir no máximo 100 caracteres.");
      setMessageType("error");
      return;
    }

    setBusy(true);
    setMessage("");
    setMessageType("");

    let uploadedPath: string | null = null;
    let metadataSaved = false;

    try {
      const { data, error: authError } = await supabase.auth.getUser();

      if (authError || data.user?.id !== profile.id) {
        throw new Error("Sessão inválida.");
      }

      const previousPath = profile.avatarPath;
      let nextPath = removeRequested ? null : previousPath;

      if (selectedFile) {
        const extension = extensions[selectedFile.type];

        if (!extension || selectedFile.size > MAX_SIZE) {
          throw new Error("Arquivo inválido.");
        }

        uploadedPath = `${profile.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(uploadedPath, selectedFile, {
            contentType: selectedFile.type,
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          throw uploadError;
        }

        nextPath = uploadedPath;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          full_name: name,
          avatar_path: nextPath,
        },
      });

      if (updateError) {
        throw updateError;
      }

      metadataSaved = true;

      setProfile({
        ...profile,
        name,
        avatarPath: nextPath,
      });

      setDraftName(name);
      setSelectedFile(null);
      clearPreview();
      setRemoveRequested(false);

      if (previousPath && previousPath !== nextPath) {
        try {
          const { error: deleteError } = await supabase.storage
            .from(BUCKET)
            .remove([previousPath]);

          if (deleteError) {
            console.error("Erro ao excluir foto antiga:", deleteError);
            setMessage(
              "Perfil salvo, mas não foi possível excluir a foto antiga.",
            );
            setMessageType("info");
            return;
          }
        } catch (deleteError) {
          console.error("Erro ao excluir foto antiga:", deleteError);
          setMessage(
            "Perfil salvo, mas não foi possível excluir a foto antiga.",
          );
          setMessageType("info");
          return;
        }
      }

      setMessage("Alterações salvas com sucesso.");
      setMessageType("success");
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);

      if (uploadedPath && !metadataSaved) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error("Erro ao limpar upload:", cleanupError);
        }
      }

      setMessage(
        metadataSaved
          ? "Perfil atualizado, mas ocorreu um erro ao finalizar."
          : "Não foi possível salvar as alterações. Tente novamente.",
      );
      setMessageType("error");
    } finally {
      setBusy(false);
    }
  }

  return {
    profile,
    draftName,
    setDraftName,
    loading,
    busy,
    message,
    messageType,
    photoUrl,
    hasChanges,
    selectAvatar,
    removeAvatar,
    saveChanges,
  };
}
