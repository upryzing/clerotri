import {type Dispatch, type SetStateAction, useEffect, useState} from 'react';
import {Pressable, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {observer} from 'mobx-react-lite';

import Clipboard from '@react-native-clipboard/clipboard';

import type {API, Member, Server} from 'revolt.js';

// import {app} from '@clerotri/Generic';
import {styles} from '@clerotri/Theme';
import {Text, Username} from '@clerotri/components/common/atoms';
import {MaterialIcon} from '@clerotri/components/common/icons';
import {SettingsEntry} from '@clerotri/components/common/settings/atoms';
import {client} from '@clerotri/lib/client';
import {commonValues} from '@clerotri/lib/themes';

const InviteSettingsEntry = observer(
  ({
    invite,
    server,
    triggerReload,
  }: {
    invite: API.Invite;
    server: Server;
    triggerReload: Dispatch<SetStateAction<number>>;
  }) => {
    const [creator, setCreator] = useState<Member | 'none' | null>(null);

    useEffect(() => {
      async function fetchCreator() {
        try {
          const member = await server.fetchMember(invite.creator);
          setCreator(member);
        } catch (e) {
          console.log(e);
          setCreator('none');
        }
      }

      fetchCreator();
    }, [server, invite.creator]);

    return (
      <SettingsEntry>
        <View style={{flex: 1, flexDirection: 'column'}}>
          <Text
            key={`invite-settings-entry-${invite._id}-id`}
            style={{fontWeight: 'bold'}}>
            {invite._id}
          </Text>
          <Text useNewText>#{client.channels.get(invite.channel)?.name}</Text>
          {/* TODO: i28n + expiry/uses */}
          {creator ? (
            <Text useNewText colour={'foregroundSecondary'}>
              Created by{' '}
              {creator !== 'none' ? (
                <Username useNewStructure user={creator.user} server={server} />
              ) : (
                'an unknown user'
              )}
            </Text>
          ) : (
            <Text useNewText colour={'foregroundSecondary'}>
              Loading invite creator...
            </Text>
          )}
        </View>
        <Pressable
          style={{
            width: 30,
            height: 20,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => {
            Clipboard.setString(
              `${client.configuration?.app}/invite/${invite._id}`,
            );
          }}>
          <View style={styles.iconContainer}>
            <MaterialIcon name={'content-copy'} size={20} />
          </View>
        </Pressable>
        {server.havePermission('ManageServer') && invite._id.length === 8 ? (
          <Pressable
            style={{
              width: 30,
              height: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onPress={() => {
              server.client.deleteInvite(invite._id);
              triggerReload(reload => reload + 1);
            }}>
            <View style={styles.iconContainer}>
              <MaterialIcon name={'delete'} size={20} color={'error'} />
            </View>
          </Pressable>
        ) : null}
      </SettingsEntry>
    );
  },
);

export const InviteSettingsSection = observer(({server}: {server: Server}) => {
  const {t} = useTranslation();

  const [reload, triggerReload] = useState(0);
  const [invites, setInvites] = useState(null as API.Invite[] | null);
  useEffect(() => {
    async function fetchInvites() {
      const i = await server.fetchInvites();
      setInvites(i);
    }

    fetchInvites();
  }, [server, reload]);

  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBlock: commonValues.sizes.medium,
        }}>
        <View style={{flex: 1}}>
          <Text type={'h1'}>{t('app.servers.settings.invites.title')}</Text>
        </View>
        {/* TODO: add channel selector 
        {server.havePermission('InviteOthers') ? (
          <Pressable
            onPress={() => {
              app.openCreateChannelModal({
                server,
                callback: () => {},
              });
            }}
            style={{
              width: 30,
              height: 20,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <View style={styles.iconContainer}>
              <MaterialIcon
                name={'add'}
                size={20}
                color={currentTheme.foregroundPrimary}
              />
            </View>
          </Pressable>
        ) : null} */}
      </View>
      {invites ? (
        invites.length ? (
          invites.map(i => (
            <InviteSettingsEntry
              key={`invite-settings-entry-${i._id}`}
              invite={i}
              server={server}
              triggerReload={triggerReload}
            />
          ))
        ) : (
          <Text>{t('app.servers.settings.invites.empty')}</Text>
        )
      ) : (
        <Text>{t('app.servers.settings.invites.loading')}</Text>
      )}
    </>
  );
});
